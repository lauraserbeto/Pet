# 02. Banco de Dados

O Pet+ usa **PostgreSQL** na **Railway**, com acesso pelo **Prisma ORM** (versão 5). O modelo completo está em [`schema.prisma`](../../backend/prisma/schema.prisma), com **18 modelos**. As alterações são versionadas em `backend/prisma/migrations/` e aplicadas com `prisma migrate deploy`.

## Tabelas

### Contas

| Tabela | O que guarda |
|---|---|
| `roles` | Os cinco perfis de acesso |
| `users` | Nome, e-mail único, hash da senha, telefone, foto, situação da conta, aceite dos termos com data e versão, etapa da candidatura e avisos já vistos |
| `password_reset_tokens` | Hash do link de recuperação, validade e uso |
| `addresses` | Endereços da conta, com um principal |

### Parceiros

| Tabela | O que guarda |
|---|---|
| `providers` | Nome comercial, CPF ou CNPJ único, situação, forma de pagamento, contato, horários, fotos e motivo da recusa. Um por usuário |
| `sitter_evaluations` | Candidatura do pet sitter: experiência, fotos, questionário, resultado e motivo da recusa |

`daily_rate` e `hourly_rate`, em `providers`, são só informativos no perfil. O valor cobrado vem do preço do serviço.

### Produtos e pedidos

| Tabela | O que guarda |
|---|---|
| `products` | Produtos da loja, com preço, estoque, categoria e situação |
| `carts` | Um carrinho por usuário |
| `cart_items` | Produto, quantidade e `unit_price_snapshot`, o preço no momento da adição |
| `orders` | Pedido de um tutor para uma loja, com total, status e cópia do endereço de entrega |
| `order_items` | Produtos do pedido, com quantidade e preço da compra |
| `payment_attempts` | Pagamento do pedido no ambiente de teste do Mercado Pago. Um por pedido |

O pagamento simulado de um pedido muda o status em `orders` e não cria registro em `payment_attempts`.

### Serviços e atendimentos

| Tabela | O que guarda |
|---|---|
| `pets` | Animais do tutor. `archived_at` marca o pet removido que tem histórico |
| `services` | Serviços de hotéis e pet sitters, com preço e situação |
| `appointments` | Atendimento: pet, serviço, parceiro, período, status, forma de pagamento da reserva e total |
| `appointment_payments` | Pagamento antecipado simulado e estorno. Um por atendimento |

### Avaliações e favoritos

| Tabela | O que guarda |
|---|---|
| `reviews` | Nota de 1 a 5 e comentário, ligados a um pedido ou a um atendimento |
| `favorites` | Produtos, hotéis e pet sitters favoritos |

`favorites.target_id` não tem chave estrangeira, porque pode apontar para um produto ou para um parceiro. A aplicação confere se o item existe ao adicionar e ignora itens excluídos ao listar.

## Relações

- **User** N:1 **Role**
- **User** 1:0..1 **Provider**
- **User** 1:N **Address**, **Pet**, **Favorite**, **Order**, **Review**, **SitterEvaluation** e **PasswordResetToken**
- **User** 1:0..1 **Cart**, e **Cart** 1:N **CartItem** N:1 **Product**
- **Provider** 1:N **Product**, **Service**, **Order**, **Appointment** e **Review**
- **Order** 1:N **OrderItem** N:1 **Product**
- **Order** 1:0..1 **PaymentAttempt**
- **Order** 1:N **Review**
- **Product** 1:N **Review**
- **Appointment** N:1 **Pet**, **Service** e **Provider**
- **Appointment** 1:0..1 **AppointmentPayment** e 1:0..1 **Review**

O atendimento chega ao tutor pelo pet. Não há ligação direta entre `appointments` e `users`.

## Estados

| Campo | Valores | Onde é validado |
|---|---|---|
| `providers.status` | `PENDENTE`, `APROVADO`, `REJEITADO`, `EM_REVISAO` | Enum no banco |
| `providers.payment_policy` e `appointments.payment_policy` | `PRESENCIAL`, `PRE_PAGO` | Enum no banco |
| `sitter_evaluations.status` | `PENDING`, `APPROVED`, `REJECTED` | Enum no banco |
| `favorites.target_type` | `PRODUCT`, `HOTEL`, `SITTER` | Enum no banco |
| `orders.status` | `AGUARDANDO_PAGAMENTO`, `PAGO`, `PREPARANDO`, `ENVIADO`, `CONCLUIDO`, `CANCELADO` | `constants/orderStatus.js` |
| `appointments.status` | `PENDENTE`, `AGUARDANDO_CONFIRMACAO`, `CONFIRMADO`, `CONCLUIDO`, `RECUSADO`, `CANCELADO` | `constants/appointmentStatus.js` |
| `appointment_payments.status` | `APPROVED`, `REFUNDED` | Restrição no banco |
| `products.status` | `ACTIVE`, `INACTIVE`, `OUT_OF_STOCK` | Aplicação |
| `services.category` | `BOARDING`, `DAYCARE`, `SITTING`, `WALKING` | Zod |
| `pets.species` | `DOG`, `CAT`, `OTHER` | Zod |

Pedidos e atendimentos antigos com status em inglês ainda são reconhecidos na leitura. As regras de mudança de estado estão em [Regras de negócio](../funcional/03-regras-de-negocio.md).

## Garantias do banco

- Um e-mail por conta e um documento por parceiro, mesmo com diferença de maiúsculas ou pontuação.
- No máximo um endereço principal por conta.
- Um produto por linha no carrinho e quantidade maior que zero.
- Estoque nunca negativo.
- Um favorito por item e por conta.
- Uma avaliação por produto do pedido e uma por atendimento.
- Um pagamento por pedido e um por atendimento.
- Produto que faz parte de um pedido não pode ser excluído.

## Limites da aplicação

| Recurso | Limite |
|---|---|
| Endereços por conta | 5 |
| Pets ativos por tutor | 10 |
| Produtos diferentes no carrinho | 50 |
| Unidades por produto no carrinho | 99 |
| Fotos na galeria do parceiro | 8 |
| Fotos na candidatura | 6 |
