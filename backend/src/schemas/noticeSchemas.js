const { z } = require("zod");

const MAX_NOTICE_KEYS = 100;

/** Chave de um aviso: tipo, id do item e status que gerou o aviso. */
const noticeKey = z
  .string()
  .regex(/^(appointment|order):[0-9a-f-]{36}:[A-Z_]{1,40}$/i, "Aviso inválido");

const noticesSeenSchema = z
  .object({
    until: z.number().int().min(0).max(Number.MAX_SAFE_INTEGER),
    keys: z.array(noticeKey).max(MAX_NOTICE_KEYS),
  })
  .strict();

module.exports = { MAX_NOTICE_KEYS, noticesSeenSchema };
