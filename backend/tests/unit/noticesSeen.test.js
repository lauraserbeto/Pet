process.env.LOG_LEVEL = "silent";
process.env.JWT_SECRET ||= "test-secret-com-mais-de-32-caracteres-0000";
process.env.DATABASE_URL ||= "postgresql://user:pass@localhost:5432/petplus_test";
process.env.FRONTEND_URL ||= "http://localhost:5173";

const { test } = require("node:test");
const assert = require("node:assert/strict");
const { NoticesSeenUseCase } = require("../../src/useCases/users/NoticesSeenUseCase");
const { noticesSeenSchema } = require("../../src/schemas/noticeSchemas");

const key = (n, status = "CONFIRMADO") =>
  `appointment:${String(n).padStart(8, "0")}-1111-4111-8111-111111111111:${status}`;

function setup(saved = null) {
  const state = { saved };
  const db = {
    user: {
      findUnique: async () => ({ notices_seen: state.saved }),
      update: async ({ data }) => {
        state.saved = data.notices_seen;
        return { id: "u" };
      },
    },
    $queryRaw: async () => [],
  };
  db.$transaction = (callback) => callback(db);
  return { state, useCase: new NoticesSeenUseCase({ db, now: () => 1000 }) };
}

test("conta sem registro devolve null e formato inválido não quebra a leitura", async () => {
  assert.equal(await setup().useCase.get("u"), null);
  assert.equal(await setup({ outro: 1 }).useCase.get("u"), null);
});

test("junta o que dois aparelhos viram, sem fazer um visto voltar a ser novo", async () => {
  const { state, useCase } = setup({ until: 500, keys: [key(1)] });
  const merged = await useCase.merge("u", { until: 300, keys: [key(1), key(2)] });
  assert.deepEqual(merged, { until: 500, keys: [key(1), key(2)] });
  assert.deepEqual(state.saved, merged);
});

test("relógio adiantado é limitado à hora do servidor", async () => {
  assert.equal((await setup().useCase.merge("u", { until: 9999, keys: [] })).until, 1000);
});

test("mantém só os avisos mais recentes", async () => {
  const keys = Array.from({ length: 100 }, (_, n) => key(n));
  const merged = await setup({ until: 1, keys }).useCase.merge("u", { until: 1, keys: [key(200)] });
  assert.equal(merged.keys.length, 100);
  assert.equal(merged.keys.at(-1), key(200));
});

test("schema recusa chave fora do formato, campo extra e lista grande", () => {
  assert.ok(noticesSeenSchema.safeParse({ until: 1, keys: [key(1)] }).success);
  assert.ok(!noticesSeenSchema.safeParse({ until: 1, keys: ["<script>"] }).success);
  assert.ok(!noticesSeenSchema.safeParse({ until: 1, keys: [], role_id: 1 }).success);
  assert.ok(
    !noticesSeenSchema.safeParse({ until: 1, keys: Array.from({ length: 101 }, (_, n) => key(n)) })
      .success
  );
});
