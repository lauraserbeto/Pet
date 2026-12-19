const AppError = require("../utils/AppError");
const { PROVIDER_STATUS } = require("../constants/providerStatus");

const PARTNER_ROLES = [2, 3, 4];

/**
 * Pedidos e atendimentos recebidos exigem cadastro aprovado (RNE-004).
 * Quem não é parceiro segue para a regra da própria rota.
 */
module.exports = function approvedPartnerMiddleware(req, _res, next) {
  if (
    PARTNER_ROLES.includes(req.userRole) &&
    req.providerStatus &&
    req.providerStatus !== PROVIDER_STATUS.APPROVED
  )
    return next(
      new AppError(
        "Seu cadastro ainda não está aprovado para operar na plataforma.",
        403,
        "PROVIDER_NOT_OPERATIONAL",
      ),
    );
  return next();
};
