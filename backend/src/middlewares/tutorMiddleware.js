const AppError = require("../utils/AppError");

const TUTOR_ROLE = 5;

// Recursos que só existem para o cliente final (ex.: pets).
module.exports = function tutorMiddleware(req, _res, next) {
  if (req.userRole !== TUTOR_ROLE)
    return next(AppError.forbidden("Acesso restrito a tutores."));
  return next();
};
