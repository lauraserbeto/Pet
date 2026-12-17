const prisma = require("../../config/database");
const { MAX_NOTICE_KEYS } = require("../../schemas/noticeSchemas");

/** Conteúdo salvo fora do formato esperado vale como "nada visto ainda". */
function normalize(value) {
  if (!value || typeof value !== "object" || !Number.isFinite(value.until)) return null;
  const keys = Array.isArray(value.keys) ? value.keys.filter((key) => typeof key === "string") : [];
  return { until: value.until, keys };
}

/**
 * O que a conta já viu nos avisos, para valer em qualquer aparelho. Os avisos
 * em si são montados no site a partir dos pedidos e agendamentos.
 */
class NoticesSeenUseCase {
  constructor({ db = prisma, now = Date.now } = {}) {
    this.db = db;
    this.now = now;
  }

  async get(userId) {
    const user = await this.db.user.findUnique({
      where: { id: userId },
      select: { notices_seen: true },
    });
    return normalize(user?.notices_seen);
  }

  /**
   * Junta o estado recebido ao salvo em vez de substituir: dois aparelhos podem
   * enviar ao mesmo tempo, e o que já foi visto nunca volta a ser novo.
   */
  async merge(userId, incoming) {
    return this.db.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT id FROM users WHERE id = ${userId}::uuid FOR UPDATE`;
      const user = await tx.user.findUnique({
        where: { id: userId },
        select: { notices_seen: true },
      });
      const current = normalize(user?.notices_seen);
      const merged = {
        // Relógio adiantado em um aparelho não pode esconder avisos futuros.
        until: Math.max(current?.until ?? 0, Math.min(incoming.until, this.now())),
        keys: [...new Set([...(current?.keys ?? []), ...incoming.keys])].slice(-MAX_NOTICE_KEYS),
      };
      await tx.user.update({
        where: { id: userId },
        data: { notices_seen: merged },
        select: { id: true },
      });
      return merged;
    });
  }
}

module.exports = new NoticesSeenUseCase();
module.exports.NoticesSeenUseCase = NoticesSeenUseCase;
