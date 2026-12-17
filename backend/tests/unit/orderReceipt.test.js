process.env.LOG_LEVEL = 'silent';
process.env.JWT_SECRET ||= 'test-secret-com-mais-de-32-caracteres-0000';
process.env.DATABASE_URL ||= 'postgresql://user:pass@localhost:5432/petplus_test';
process.env.FRONTEND_URL ||= 'http://localhost:5173';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { GetOrderReceiptUseCase } = require('../../src/useCases/payments/GetOrderReceiptUseCase');
const { paymentFixture } = require('../helpers/paymentFixture');

function paid() {
  const fixture = paymentFixture();
  fixture.state.order.status = 'PAGO';
  fixture.state.order.payment_attempt = { status: 'APPROVED', external_id: '123456' };
  Object.assign(fixture.state.payment, {
    date_approved: '2026-10-12T12:00:00Z', payment_method_id: 'visa', payment_type_id: 'credit_card',
    installments: 1, card: { last_four_digits: '5682', cardholder: { name: 'APRO' } },
  });
  return fixture;
}
const receipt = (fixture, extra = {}) => new GetOrderReceiptUseCase(fixture).execute({
  userId: fixture.userId, userRole: 5, orderId: fixture.orderId, ...extra,
});

test('comprovante devolve só os dados de pagamento exibidos', async () => {
  const { order, payment } = await receipt(paid());
  assert.equal(order.total_price, 90);
  assert.deepEqual(payment, {
    provider: 'MERCADO_PAGO', transaction_id: '123456',
    details: { approved_at: '2026-10-12T12:00:00Z', method: 'visa', type: 'credit_card', installments: 1, card_last_four: '5682' },
  });
});

test('comprovante é restrito ao tutor dono e ao pedido pago', async () => {
  const fixture = paid();
  await assert.rejects(receipt(fixture, { userId: 'other' }), { statusCode: 404 });
  await assert.rejects(receipt(fixture, { userRole: 2 }), { statusCode: 403 });
  for (const status of ['AGUARDANDO_PAGAMENTO', 'CANCELADO']) {
    fixture.state.order.status = status;
    await assert.rejects(receipt(fixture), { statusCode: 409 });
  }
});

test('provedor indisponível ou pagamento de outro pedido não expõe detalhes', async () => {
  const fixture = paid();
  fixture.state.payment.external_reference = 'outro';
  assert.equal((await receipt(fixture)).payment.details, null);
  fixture.gateway.getPayment = async () => { throw new Error('fora do ar'); };
  assert.equal((await receipt(fixture)).payment.details, null);
});

test('pedido pago no modo simulado não consulta o Mercado Pago', async () => {
  const fixture = paid();
  fixture.state.order.payment_attempt = null;
  fixture.gateway.getPayment = async () => { throw new Error('não deveria consultar'); };
  assert.deepEqual((await receipt(fixture)).payment, { provider: 'SIMULATED', details: null });
});
