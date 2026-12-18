const prisma = require("../../config/database");
const mercadoPago = require("../../services/MercadoPagoService");
const AppError = require("../../utils/AppError");
const { formatOrder } = require("../../utils/orderFormatter");
const { restockItems } = require("../../utils/orderStock");
const { lockOrder, orderConcurrencyError } = require("../../utils/orderConcurrency");
const { ORDER_STATUS } = require("../../constants/orderStatus");

const TUTOR_ROLE = 5;
// Pagamentos encerrados sem cobrança. Qualquer outro estado impede o cancelamento.
const CLOSED_PAYMENTS = ["rejected", "cancelled"];
// Prazo para uma geração de link em andamento terminar antes de cancelar.
const LINK_CREATION_MS = 60 * 1000;

const ORDER_INCLUDE = {
  items: {
    include: {
      product: {
        select: { id: true, name: true, image_url: true, sku: true, price: true },
      },
    },
  },
  provider: { select: { id: true, business_name: true } },
  payment_attempt: true,
};

/**
 * Cancelamento pelo tutor, só antes do pagamento. Se o Mercado Pago já foi
 * aberto, confere se há pagamento, encerra o link e confere de novo antes de
 * devolver o estoque. Sem resposta do provedor, nada é cancelado.
 */
class CancelOrderUseCase {
  constructor({ database = prisma, gateway = mercadoPago, now = Date.now } = {}) {
    this.database = database;
    this.gateway = gateway;
    this.now = now;
  }

  async execute({ userId, userRole, orderId }) {
    if (userRole !== TUTOR_ROLE)
      throw AppError.forbidden("Apenas tutores podem cancelar os próprios pedidos.");
    const order = await this.load(this.database, orderId, userId);
    if (order.status === ORDER_STATUS.CANCELLED) return formatOrder(order);
    this.assertUnpaid(order);
    if (order.payment_attempt) await this.closeGateway(order);

    try {
      return await this.database.$transaction(
        async (tx) => {
          await lockOrder(tx, orderId);
          const current = await this.load(tx, orderId, userId);
          // Repetir o cancelamento não devolve o estoque outra vez.
          if (current.status === ORDER_STATUS.CANCELLED) return formatOrder(current);
          this.assertUnpaid(current);
          if (current.payment_attempt?.id !== order.payment_attempt?.id)
            throw AppError.conflict("O pagamento acabou de ser iniciado. Atualize a página.");
          await tx.order.update({
            where: { id: orderId },
            data: { status: ORDER_STATUS.CANCELLED, updated_at: new Date(this.now()) },
          });
          if (current.payment_attempt)
            await tx.paymentAttempt.update({
              where: { id: current.payment_attempt.id },
              data: { status: "CANCELLED" },
            });
          await restockItems(tx, current.items);
          return formatOrder(await this.load(tx, orderId, userId));
        },
        { timeout: 15000 },
      );
    } catch (error) {
      throw orderConcurrencyError(error);
    }
  }

  async load(db, orderId, userId) {
    const order = await db.order.findFirst({
      where: { id: orderId, customer_id: userId },
      include: ORDER_INCLUDE,
    });
    if (!order) throw AppError.notFound("Pedido não encontrado.");
    return order;
  }

  assertUnpaid(order) {
    if (order.status !== ORDER_STATUS.AWAITING_PAYMENT)
      throw AppError.conflict(
        "Só é possível cancelar antes do pagamento. Atualize a página para ver a situação do pedido.",
      );
  }

  async closeGateway(order) {
    const attempt = order.payment_attempt;
    if (
      !attempt.preference_id &&
      this.now() - new Date(attempt.created_at).getTime() < LINK_CREATION_MS
    )
      throw AppError.conflict(
        "O link de pagamento ainda está sendo gerado. Tente cancelar novamente em um minuto.",
      );
    this.gateway.assertEnabled();
    await this.gateway.assertTestAccount();
    await this.assertNoPayment(order.id);
    if (!attempt.preference_id) return;
    await this.gateway.expirePreference(attempt.preference_id);
    // Um pagamento pode ter entrado entre a consulta e o encerramento do link.
    await this.assertNoPayment(order.id);
  }

  async assertNoPayment(orderId) {
    const payments = await this.gateway.searchPayments(orderId);
    if (payments.some((payment) => !CLOSED_PAYMENTS.includes(payment.status)))
      throw new AppError(
        "Encontramos um pagamento deste pedido no Mercado Pago. Aguarde a confirmação antes de cancelar.",
        409,
        "PAYMENT_FOUND",
      );
  }
}

module.exports = new CancelOrderUseCase();
module.exports.CancelOrderUseCase = CancelOrderUseCase;
