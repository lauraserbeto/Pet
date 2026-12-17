const createOrderUseCase = require('../useCases/orders/CreateOrderUseCase');
const confirmOrderPaymentUseCase = require('../useCases/orders/ConfirmOrderPaymentUseCase');
const { PAYMENT_PROVIDER, PAYMENT_STATUS } = require('../constants/orderStatus');
const listCustomerOrdersUseCase = require('../useCases/orders/ListCustomerOrdersUseCase');
const listProviderOrdersUseCase = require('../useCases/orders/ListProviderOrdersUseCase');
const updateOrderStatusUseCase = require('../useCases/orders/UpdateOrderStatusUseCase');
const { listOrdersQuerySchema, updateOrderStatusSchema } = require('../schemas/orderSchemas');
const { MERCADO_PAGO } = require('../config/env');
const AppError = require('../utils/AppError');

class OrderController {
  async create(req, res, next) {
    try {
      const result = await createOrderUseCase.execute({
        userId: req.userId,
        userRole: req.userRole,
        addressId: req.body.address_id,
      });

      return res.status(201).json(result);
    } catch (err) {
      return next(err);
    }
  }

  async pay(req, res, next) {
    try {
      if (MERCADO_PAGO.enabled) {
        throw AppError.conflict('Pagamento simulado indisponível. Finalize pelo Mercado Pago.');
      }
      const result = await confirmOrderPaymentUseCase.execute({
        userId: req.userId,
        userRole: req.userRole,
        orderId: req.params.orderId,
        paymentResult: {
          provider: PAYMENT_PROVIDER.SIMULATED,
          status: PAYMENT_STATUS.APPROVED,
          external_id: null,
        },
      });

      return res.status(200).json(result);
    } catch (err) {
      return next(err);
    }
  }

  /** GET /api/v1/orders — Pedidos do tutor autenticado */
  async listMine(req, res, next) {
    try {
      const { page, limit, view } = listOrdersQuerySchema.parse(req.query);

      const result = await listCustomerOrdersUseCase.execute({
        userId: req.userId,
        page,
        limit,
      });

      res.set('X-Total-Count', String(result.total));
      res.set('X-Page', String(result.page));
      res.set('X-Limit', String(result.limit));
      res.set('X-Total-Pages', String(result.totalPages));

      return res.status(200).json(view === 'page' ? result : result.orders);
    } catch (err) {
      return next(err);
    }
  }

  /** GET /api/v1/orders/received e GET /api/v1/providers/orders — Pedidos recebidos pelo parceiro */
  async listReceived(req, res, next) {
    try {
      const { page, limit, view, q, status } = listOrdersQuerySchema.parse(req.query);

      const result = await listProviderOrdersUseCase.execute({
        userId: req.userId,
        page,
        limit,
        q,
        status,
        includeSummary: view === 'page',
      });

      res.set('X-Total-Count', String(result.total));
      res.set('X-Page', String(result.page));
      res.set('X-Limit', String(result.limit));
      res.set('X-Total-Pages', String(result.totalPages));

      return res.status(200).json(view === 'page' ? result : result.orders);
    } catch (err) {
      return next(err);
    }
  }

  /** PATCH /api/v1/orders/:id/status — Atualiza status com máquina de estados e ownership */
  async updateStatus(req, res, next) {
    try {
      const parsed = updateOrderStatusSchema.safeParse(req.body);
      if (!parsed.success) {
        const AppError = require('../utils/AppError');
        const messages = parsed.error.issues.map((e) => e.message).join(', ');
        return next(AppError.validation(messages));
      }

      const { status } = parsed.data;
      const orderId = req.params.id;

      const result = await updateOrderStatusUseCase.execute({
        orderId,
        status,
        userId: req.userId,
        userRole: req.userRole,
      });

      return res.status(200).json(result);
    } catch (err) {
      return next(err);
    }
  }
}

module.exports = new OrderController();
