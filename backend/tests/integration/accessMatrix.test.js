process.env.LOG_LEVEL = 'silent';
process.env.JWT_SECRET ||= 'test-secret-com-mais-de-32-caracteres-0000';
process.env.DATABASE_URL ||= 'postgresql://user:pass@localhost:5432/petplus_test';
process.env.FRONTEND_URL ||= 'http://localhost:5173';

// Matriz de acesso: cada rota restrita recusa quem não deveria entrar, antes de
// tocar no banco. Propriedade do recurso é coberta nos testes de cada domínio.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const { signTestToken } = require('../helpers/authState');
const app = require('../../src/app');

const ID = '11111111-1111-4111-8111-111111111111';
const ADMIN = 1, STORE = 2, HOTEL = 3, SITTER = 4, TUTOR = 5;
const service = { name: 'Passeio', category: 'WALKING', price: 50 };
const product = { name: 'Ração', category: 'Alimentação', price: 50, stock_quantity: 1 };
const booking = { service_id: ID, pet_id: ID, start_time: '2030-01-01T10:00:00Z', end_time: '2030-01-02T10:00:00Z' };

// [método, rota, perfis aceitos, corpo]
const ROUTES = [
  ['get', '/admin/metrics', [ADMIN]],
  ['get', '/users/admin/users', [ADMIN]],
  ['get', '/users/admin/evaluations', [ADMIN]],
  ['patch', `/users/admin/users/${ID}/active`, [ADMIN], { is_active: false }],
  ['patch', `/users/admin/evaluations/${ID}`, [ADMIN], { status: 'APPROVED' }],
  ['get', '/providers', [ADMIN]],
  ['patch', `/providers/${ID}/status`, [ADMIN], { status: 'APROVADO' }],
  ['get', '/providers/me', [STORE, HOTEL, SITTER]],
  ['put', '/providers/me', [STORE, HOTEL, SITTER], { phone: '11999990000' }],
  ['put', '/providers/profile', [STORE, HOTEL, SITTER], { description: 'x' }],
  ['get', '/providers/completeness', [STORE, HOTEL, SITTER]],
  ['get', '/providers/me/metrics', [STORE, HOTEL, SITTER]],
  ['get', '/providers/services', [HOTEL, SITTER]],
  ['post', '/providers/services', [HOTEL, SITTER], service],
  ['put', `/providers/services/${ID}`, [HOTEL, SITTER], service],
  ['delete', `/providers/services/${ID}`, [HOTEL, SITTER]],
  ['post', '/products', [STORE], product],
  ['put', `/products/${ID}`, [STORE], product],
  ['delete', `/products/${ID}`, [STORE]],
  ['patch', `/orders/${ID}/status`, [STORE], { status: 'PREPARANDO' }],
  ['get', '/users/me/pets', [TUTOR]],
  ['post', '/users/me/pets', [TUTOR], { name: 'Rex', species: 'DOG' }],
  ['get', `/users/me/pets/${ID}`, [TUTOR]],
  ['put', `/users/me/pets/${ID}`, [TUTOR], { name: 'Rex' }],
  ['delete', `/users/me/pets/${ID}`, [TUTOR]],
  ['post', '/orders', [TUTOR], { address_id: ID }],
  ['post', `/orders/${ID}/pay`, [TUTOR]],
  ['post', `/orders/${ID}/cancel`, [TUTOR]],
  ['post', `/orders/${ID}/payment-preference`, [TUTOR]],
  ['get', `/orders/${ID}/payment-status`, [TUTOR]],
  ['get', `/orders/${ID}/receipt`, [TUTOR]],
  ['post', '/appointments', [TUTOR], booking],
  ['post', `/appointments/${ID}/pay`, [TUTOR]],
  ['post', '/reviews', [TUTOR], { rating: 5, product_id: ID, order_id: ID }],
  ['get', `/reviews/mine?product_id=${ID}&order_id=${ID}`, [TUTOR]],
  ['post', '/cart/items', [TUTOR], { product_id: ID, quantity: 1 }],
  ['post', '/cart/merge', [TUTOR], { items: [{ product_id: ID, quantity: 1 }] }],
  ['get', '/users/me/evaluations', [SITTER]],
  ['post', '/users/me/evaluations', [SITTER], { experience_details: 'x' }],
];

// Exigem sessão, mas a regra é só de propriedade.
const SESSION_ONLY = [
  ['get', '/users/me'],
  ['put', '/users/me'],
  ['patch', '/users/me/password'],
  ['post', '/users/me/avatar'],
  ['get', '/users/me/notices-seen'],
  ['put', '/users/me/notices-seen'],
  ['get', '/addresses'],
  ['post', '/addresses'],
  ['put', `/addresses/${ID}`],
  ['patch', `/addresses/${ID}/default`],
  ['delete', `/addresses/${ID}`],
  ['get', '/favorites'],
  ['get', '/favorites/ids'],
  ['post', '/favorites'],
  ['delete', `/favorites/PRODUCT/${ID}`],
  ['get', '/cart'],
  ['delete', '/cart'],
  ['patch', `/cart/items/${ID}`],
  ['delete', `/cart/items/${ID}`],
  ['get', '/orders'],
  ['get', '/orders/received'],
  ['get', '/orders/payment-config'],
  ['get', '/providers/orders'],
  ['post', '/providers/me/resubmit'],
  ['get', '/products/provider'],
  ['get', '/appointments'],
  ['get', '/appointments/my'],
  ['get', '/appointments/provider'],
  ['get', `/appointments/${ID}`],
  ['patch', `/appointments/${ID}/status`],
];

const call = (method, path, body, token) => {
  const req = request(app)[method](`/api/v1${path}`);
  if (token) req.set('Authorization', `Bearer ${token}`);
  return body ? req.send(body) : req;
};
const tokenFor = (role_id, provider_status) =>
  signTestToken({ id: `00000000-0000-4000-8000-00000000000${role_id}`, role_id, provider_status });

test('toda rota privada responde 401 sem sessão', async () => {
  for (const [method, path, , body] of [...ROUTES, ...SESSION_ONLY]) {
    const res = await call(method, path, body);
    assert.equal(res.status, 401, `${method} ${path}`);
  }
});

test('cada rota restrita responde 403 para os perfis não autorizados', async () => {
  for (const [method, path, allowed, body] of ROUTES) {
    for (const role of [ADMIN, STORE, HOTEL, SITTER, TUTOR].filter((r) => !allowed.includes(r))) {
      const token = tokenFor(role, [STORE, HOTEL, SITTER].includes(role) ? 'APROVADO' : null);
      const res = await call(method, path, body, token);
      assert.equal(res.status, 403, `${method} ${path} com perfil ${role}: ${res.status}`);
    }
  }
});

test('parceiro em análise não consulta nem altera pedidos e atendimentos', async () => {
  const routes = [
    ['get', '/orders/received'],
    ['get', '/providers/orders'],
    ['patch', `/orders/${ID}/status`, { status: 'PREPARANDO' }],
    ['get', '/appointments'],
    ['get', '/appointments/provider'],
    ['get', `/appointments/${ID}`],
    ['patch', `/appointments/${ID}/status`, { status: 'CONFIRMADO' }],
  ];
  for (const status of ['PENDENTE', 'EM_REVISAO'])
    for (const role of [STORE, HOTEL, SITTER])
      for (const [method, path, body] of routes) {
        const res = await call(method, path, body, tokenFor(role, status));
        assert.equal(res.status, 403, `${method} ${path} ${role} ${status}`);
        assert.equal(res.body.error.code, 'PROVIDER_NOT_OPERATIONAL');
      }
});
