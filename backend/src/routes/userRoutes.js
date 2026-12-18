const express = require("express");
const router = express.Router();
const UserController = require("../controllers/UserController");
const authMiddleware = require("../middlewares/authMiddleware");
const adminMiddleware = require("../middlewares/adminMiddleware");
const validate = require("../middlewares/validate");
const {
  updateProfileSchema,
  changePasswordSchema,
  uploadAvatarSchema,
  submitSitterEvaluationSchema,
  userIdParamsSchema,
  updateUserActiveSchema,
  reviewSitterEvaluationSchema,
  evaluationsQuerySchema,
} = require("../schemas/userSchemas");
const { noticesSeenSchema } = require("../schemas/noticeSchemas");

router.use(authMiddleware);

/**
 * @swagger
 * /api/v1/users/me:
 *   get:
 *     summary: Retorna os dados do perfil logado
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Dados do usuário
 */
router.get("/me", UserController.getMe);

/**
 * @swagger
 * /api/v1/users/me/notices-seen:
 *   get:
 *     summary: O que a conta já viu nos avisos (null se nada foi registrado)
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Objeto seen com until (ms) e keys, ou null
 *   put:
 *     summary: Junta avisos vistos aos já registrados
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Estado resultante
 */
router.get("/me/notices-seen", UserController.getNoticesSeen);
router.put(
  "/me/notices-seen",
  validate({ body: noticesSeenSchema }),
  UserController.updateNoticesSeen,
);

/**
 * @swagger
 * /api/v1/users/me:
 *   put:
 *     summary: Atualiza os dados de perfil (Tutor/Parceiro)
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: Perfil atualizado
 */
router.put(
  "/me",
  validate({ body: updateProfileSchema }),
  UserController.updateProfile,
);

/**
 * @swagger
 * /api/v1/users/me/password:
 *   patch:
 *     summary: Atualiza a senha do usuário logado
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               currentPassword:
 *                 type: string
 *               newPassword:
 *                 type: string
 *     responses:
 *       200:
 *         description: Senha atualizada
 */
router.patch(
  "/me/password",
  validate({ body: changePasswordSchema }),
  UserController.updatePassword,
);

/**
 * @swagger
 * /api/v1/users/me/avatar:
 *   post:
 *     summary: Atualiza a foto de perfil (base64 data URL)
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               image:
 *                 type: string
 *                 description: data URL no formato `data:image/<jpeg|png|webp>;base64,...`, arquivo de até 2 MB
 *     responses:
 *       200:
 *         description: Avatar atualizado, retorna o usuário
 *       413:
 *         description: Corpo acima do limite da rota (PAYLOAD_TOO_LARGE)
 *       422:
 *         description: Formato inválido ou imagem acima de 2 MB
 */
router.post(
  "/me/avatar",
  validate({ body: uploadAvatarSchema }),
  UserController.uploadAvatar,
);

/**
 * @swagger
 * /api/v1/users/me/evaluations:
 *   post:
 *     summary: Envia uma avaliação de um Pet Sitter (Fluxo Tutor)
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - experience_details
 *             properties:
 *               experience_details:
 *                 oneOf:
 *                   - type: string
 *                   - type: object
 *               environment_photos:
 *                 type: array
 *                 maxItems: 6
 *                 items:
 *                   type: string
 *                   description: data URL JPEG/PNG/WebP de até 2 MB, ou URL https
 *               quiz_answers:
 *                 type: object
 *     responses:
 *       201:
 *         description: Avaliação enviada e aguardando revisão
 *       413:
 *         description: Corpo acima do limite da rota (PAYLOAD_TOO_LARGE)
 *       422:
 *         description: Foto de tipo não permitido, acima de 2 MB ou mais de 6 fotos
 */
router.post(
  "/me/evaluations",
  validate({ body: submitSitterEvaluationSchema }),
  UserController.submitSitterEvaluation,
);

/**
 * @swagger
 * /api/v1/users/me/evaluations:
 *   get:
 *     summary: Candidatura mais recente do pet sitter, com o motivo da recusa
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Candidatura ou null quando nada foi enviado
 *       403:
 *         description: Acesso restrito a pet sitters
 */
router.get("/me/evaluations", UserController.getOwnEvaluation);

/**
 * @swagger
 * /api/v1/users/admin/evaluations:
 *   get:
 *     summary: Lista todas as avaliações pendentes (Admin)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de avaliações
 */
router.get(
  "/admin/evaluations",
  adminMiddleware,
  validate({ query: evaluationsQuerySchema }),
  UserController.getEvaluations,
);

/**
 * @swagger
 * /api/v1/users/admin/users:
 *   get:
 *     summary: Lista todos os usuários da plataforma (Admin)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: role_id
 *         schema: { type: integer }
 *       - in: query
 *         name: q
 *         schema: { type: string }
 *       - in: query
 *         name: page
 *         schema: { type: integer }
 *       - in: query
 *         name: limit
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Lista de usuários (metadados de paginação nos headers X-Total-*)
 */
router.get("/admin/users", adminMiddleware, UserController.listUsers);

/**
 * @swagger
 * /api/v1/users/admin/users/{id}/active:
 *   patch:
 *     summary: Ativa ou desativa uma conta (Admin)
 *     description: >
 *       Desativar suspende a conta: o login e os tokens já emitidos param de valer
 *       e os produtos e serviços do parceiro saem da vitrine. Não envia e-mail e não
 *       altera o status do cadastro de parceiro (recusa é feita em PATCH /providers/{id}/status).
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [is_active]
 *             properties:
 *               is_active:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Conta atualizada (id, nome, e-mail, papel e is_active)
 *       403:
 *         description: Não é admin, ou a conta alvo é de administrador
 *       404:
 *         description: Usuário não encontrado
 *       422:
 *         description: Dados inválidos ou tentativa de alterar a própria conta
 */
router.patch(
  "/admin/users/:id/active",
  adminMiddleware,
  validate({ params: userIdParamsSchema, body: updateUserActiveSchema }),
  UserController.setActive,
);

/**
 * @swagger
 * /api/v1/users/admin/evaluations/{id}:
 *   patch:
 *     summary: Aprova ou rejeita uma avaliação de parceiro (Admin)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [APROVADO, REJEITADO]
 *     responses:
 *       200:
 *         description: Avaliação revisada
 */
router.patch(
  "/admin/evaluations/:id",
  adminMiddleware,
  validate({ params: userIdParamsSchema, body: reviewSitterEvaluationSchema }),
  UserController.reviewEvaluation,
);

module.exports = router;
