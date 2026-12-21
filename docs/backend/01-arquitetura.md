# 01. Arquitetura do Servidor

O back-end do Pet+ é uma API em Node.js e Express 5, com dados no PostgreSQL por meio do Prisma. O código é dividido por responsabilidade.

## Estrutura de pastas (`backend/src/`)

- **`app.js` e `server.js`**: `app.js` monta os middlewares globais e as rotas. `server.js` inicia o servidor.
- **`config/`**: banco de dados, variáveis de ambiente, logs, Sentry e Swagger. O servidor não inicia sem as variáveis obrigatórias.
- **`routes/`**: define os endereços da API e aplica autenticação, perfil e validação.
- **`controllers/`**: recebe a requisição, chama a regra de negócio e devolve a resposta. Erros seguem para o `errorHandler` com `next(err)`.
- **`useCases/`**: concentra as regras de negócio, uma ação por arquivo (ex.: `CreateOrderUseCase`).
- **`repositories/`**: reúne parte do acesso ao banco. Alguns controllers e use cases usam o Prisma diretamente.
- **`schemas/`**: validação das entradas com **Zod**, por domínio.
- **`services/`**: comunicação com serviços externos: `CepService` (ViaCEP), `EmailService` (Resend) e `MercadoPagoService`. Também fica aqui o `DocumentVerificationService`, que confere CPF e CNPJ sem consultar órgãos externos.
- **`security/`**: regra de senha, padronização de e-mail e documento e bloqueio de alterações simultâneas de credenciais.
- **`constants/`**: estados de pedidos, atendimentos e parceiros, forma de pagamento e versão dos termos.
- **`utils/`**: funções de apoio, como `AppError`, formatação de respostas e horário de atendimento.
- **`middlewares/`**: verificações feitas antes dos controllers.

### Middlewares

| Middleware | O que faz |
|---|---|
| `authMiddleware` | Confere o token e consulta no banco se a conta está ativa e qual é o perfil. Parceiro recusado só acessa as rotas de correção |
| `adminMiddleware` | Libera somente o administrador (`role_id` 1) |
| `providerMiddleware` | Libera somente parceiros (`role_id` 2, 3 e 4) |
| `tutorMiddleware` | Libera somente tutores (`role_id` 5) |
| `approvedPartnerMiddleware` | Barra parceiros sem aprovação em pedidos recebidos e atendimentos |
| `validate` | Aplica o schema Zod ao corpo, aos parâmetros e à busca |
| `bodyLimits` | Define o tamanho máximo do corpo por rota |
| `requestLimits` | Limita a quantidade de requisições |
| `metrics` | Registra contagem, erros e tempo de resposta por rota |
| `errorHandler` e `notFoundHandler` | Padronizam as respostas de erro |

Algumas regras de perfil ficam nos use cases e controllers, como criar pedido, avaliar e gerenciar serviços.

## Fluxo de uma requisição

1. O cliente envia `POST /api/v1/addresses` com `Authorization: Bearer <jwt>`.
2. A API aplica os limites de requisições e de tamanho do corpo.
3. O `authMiddleware` confere o token e a situação da conta no banco.
4. O `validate` confere o corpo com Zod. Dados inválidos retornam 422.
5. O controller chama a regra de negócio, que confere o limite de endereços e o CEP e grava no banco.
6. A API responde 201 com o endereço criado.
7. Se algo falhar, o `errorHandler` responde no formato padrão.

## Limites

**Tamanho do corpo** (`middlewares/bodyLimits.js`): 100 KB por padrão. Cinco rotas de imagem aceitam mais, conforme a quantidade de imagens de até 2 MB:

| Rota | Imagens |
|---|---|
| `POST /api/v1/users/me/avatar` | 1 |
| `POST /api/v1/products` e `PUT /api/v1/products/:id` | 1 |
| `PUT /api/v1/providers/profile` | 9 (foto e galeria de 8) |
| `POST /api/v1/users/me/evaluations` | 6 |

**Quantidade de requisições** (`middlewares/requestLimits.js`):

| Rotas | Limite |
|---|---|
| API em geral | 300 em 5 minutos |
| `/api/v1/auth` | 20 em 15 minutos |
| Notificação do Mercado Pago | 600 por minuto |
| `/api/health` e `/api/metrics` | 60 por minuto cada |

## Padronização

- **Endereços:** as rotas do sistema usam o prefixo `/api/v1`. As de diagnóstico usam `/api`.
- **JSON:** a comunicação é feita em JSON, inclusive o envio de imagens em base64.
- **Documentação:** Swagger em `/api-docs`, gerado pelas anotações JSDoc.
- **Identificador:** cada resposta traz o cabeçalho `X-Request-Id`, para localizar a requisição nos logs.
- **Formato de erro:**
  ```jsonc
  {
    "error": { "code": "VALIDATION_ERROR", "message": "Dados inválidos", "details": [] },
    "message": "Dados inválidos"
  }
  ```

| Código | Uso |
|---|---|
| 200, 201 e 204 | Sucesso |
| 400 | JSON malformado ou requisição inválida |
| 401 | Sessão ausente, inválida ou de conta desativada |
| 403 | Perfil sem permissão |
| 404 | Registro ou rota não encontrada |
| 409 | Conflito com a situação atual, como estoque ou horário ocupado |
| 413 | Corpo acima do limite da rota |
| 422 | Dados inválidos |
| 429 | Muitas requisições |
| 500 | Erro interno |
| 503 | Pagamento indisponível no ambiente |

## Banco e publicação

As alterações do banco ficam em `backend/prisma/migrations/`. O comando `npm start` executa `prisma migrate deploy` antes de iniciar a API. Os SQLs antigos ficam em `backend/prisma/legacy-migrations/manual/`, apenas como histórico. O processo completo está em [Deploy](../runbooks/deploy-reprodutivel.md).
