const prisma = require('../../config/database');
const mercadoPago = require('../../services/MercadoPagoService');
const AppError = require('../../utils/AppError');
const logger = require('../../config/logger');
const { formatOrder } = require('../../utils/orderFormatter');
const { ORDER_STATUS, PAYMENT_PROVIDER, normalizeOrderStatus } = require('../../constants/orderStatus');
const { cents } = require('./CreatePaymentPreferenceUseCase');

const RECEIPT_STATUSES = [ORDER_STATUS.PAID, ORDER_STATUS.PREPARING, ORDER_STATUS.SHIPPED, ORDER_STATUS.COMPLETED];

/**
 * Comprovante do pedido pago. O Mercado Pago não devolve um recibo pronto, então
 * os dados são lidos na hora e só os campos exibidos saem da API. Nada é gravado.
 */
class GetOrderReceiptUseCase {
  constructor({ database = prisma, gateway = mercadoPago } = {}) {
    this.database = database;
    this.gateway = gateway;
  }

  async execute({ userId, userRole, orderId }) {
    if (userRole !== 5) throw AppError.forbidden('Apenas tutores podem consultar comprovantes.');
    const order = await this.database.order.findFirst({
      where: { id: orderId, customer_id: userId },
      include: {
        provider: { select: { id: true, business_name: true } },
        customer: { select: { id: true, full_name: true, email: true } },
        items: { include: { product: { select: { id: true, name: true, sku: true } } } },
        payment_attempt: { select: { status: true, external_id: true } },
      },
    });
    if (!order) throw AppError.notFound('Pedido não encontrado.');
    if (!RECEIPT_STATUSES.includes(normalizeOrderStatus(order.status))) {
      throw AppError.conflict('O comprovante fica disponível depois que o pagamento é confirmado.');
    }
    return { order: formatOrder(order), payment: await this.payment(order) };
  }

  async payment(order) {
    const attempt = order.payment_attempt;
    if (attempt?.status !== 'APPROVED' || !attempt.external_id) {
      return { provider: PAYMENT_PROVIDER.SIMULATED, details: null };
    }
    const base = { provider: PAYMENT_PROVIDER.MERCADO_PAGO, transaction_id: attempt.external_id };
    try {
      const payment = await this.gateway.getPayment(attempt.external_id);
      if (String(payment.id) !== attempt.external_id || payment.external_reference !== order.id ||
          payment.status !== 'approved' || cents(payment.transaction_amount) !== cents(order.total_price)) {
        throw new Error('RECEIPT_MISMATCH');
      }
      return {
        ...base,
        details: {
          approved_at: payment.date_approved ?? null,
          method: payment.payment_method_id ?? null,
          type: payment.payment_type_id ?? null,
          installments: payment.installments ?? null,
          card_last_four: payment.card?.last_four_digits ?? null,
        },
      };
    } catch {
      // Provedor fora do ar não impede o comprovante. O erro do SDK pode conter
      // credenciais, por isso não vai para o log.
      logger.warn({ orderId: order.id }, 'Detalhes do pagamento indisponíveis para o comprovante');
      return { ...base, details: null };
    }
  }
}

module.exports = new GetOrderReceiptUseCase();
module.exports.GetOrderReceiptUseCase = GetOrderReceiptUseCase;
