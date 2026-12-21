# 03. Endpoints da API

As rotas do sistema usam o prefixo `/api/v1`. As de diagnóstico usam `/api`.

## Swagger

- **Local:** [http://localhost:3000/api-docs](http://localhost:3000/api-docs)
- **Publicado:** [https://api-petplus.up.railway.app/api-docs](https://api-petplus.up.railway.app/api-docs)

O Swagger é gerado pelas anotações `@swagger` no código. Oito rotas ainda não têm anotação e só aparecem neste documento: as quatro de serviços e as de configuração, preferência, consulta e comprovante de pagamento.

## Como ler as tabelas

A coluna **Acesso** indica quem pode usar a rota:

- **Público:** sem entrar na conta.
- **Conta:** qualquer pessoa conectada, sempre com os próprios dados.
- **Tutor, Lojista, Hotel, Pet sitter, Parceiro ou Admin:** somente esse perfil. Parceiro reúne lojista, hotel e pet sitter.

Um parceiro com cadastro recusado só acessa as rotas necessárias para corrigir e reenviar o cadastro.

## Autenticação (`/auth`)

| Rota | Acesso | O que faz |
|---|---|---|
| `POST /register` | Público | Cria conta de tutor, lojista, hotel ou pet sitter. Exige o aceite dos termos vigentes |
| `POST /login` | Público | Devolve o token, válido por 1 dia, e os dados básicos da conta |
| `POST /forgot-password` | Público | Envia o link de recuperação. A resposta não revela se o e-mail existe |
| `POST /reset-password` | Público | Troca a senha com o link, válido por 1 hora e para um único uso |

**Regra de senha:** mínimo de 8 caracteres, uma letra maiúscula e um número. Vale no cadastro, na troca e na recuperação.

## Conta (`/users`)

| Rota | Acesso | O que faz |
|---|---|---|
| `GET /me` | Conta | Dados da conta |
| `PUT /me` | Conta | Atualiza nome, telefone e foto. O e-mail não muda |
| `PATCH /me/password` | Conta | Troca a senha com a senha atual e cancela links de recuperação pendentes |
| `POST /me/avatar` | Conta | Envia a foto em base64: JPEG, PNG ou WebP, até 2 MB |
| `GET /me/notices-seen` e `PUT /me/notices-seen` | Conta | Consulta e grava os avisos já vistos |
| `GET /me/evaluations` | Pet sitter | Candidatura mais recente, com o motivo em caso de recusa |
| `POST /me/evaluations` | Pet sitter | Envia a candidatura. Não aceita outra enquanto houver uma em análise ou aprovada |

## Pets (`/users/me/pets`)

| Rota | Acesso | O que faz |
|---|---|---|
| `GET /` e `GET /:id` | Tutor | Lista e detalhe |
| `POST /` | Tutor | Cadastra. Limite de 10 pets. Espécie: `DOG`, `CAT` ou `OTHER` |
| `PUT /:id` | Tutor | Atualiza |
| `DELETE /:id` | Tutor | Remove. Retorna 409 se houver atendimento em aberto, mesmo com a data vencida. Pet com histórico é arquivado |

## Endereços (`/addresses`)

| Rota | Acesso | O que faz |
|---|---|---|
| `GET /` | Conta | Lista, com o principal primeiro |
| `POST /` | Conta | Cadastra. Limite de 5. O primeiro vira o principal. O CEP é conferido no ViaCEP |
| `PUT /:id` | Conta | Atualiza |
| `PATCH /:id/default` | Conta | Define o principal |
| `DELETE /:id` | Conta | Remove. Retorna 409 se for o único endereço e houver pedido em aberto |

## Favoritos (`/favorites`)

| Rota | Acesso | O que faz |
|---|---|---|
| `GET /` | Conta | Lista com os dados do item. Aceita `?type=PRODUCT`, `HOTEL` ou `SITTER` |
| `GET /ids` | Conta | Lista só os identificadores |
| `POST /` | Conta | Adiciona. Repetir não cria outro |
| `DELETE /:type/:targetId` | Conta | Remove |

No site, somente o tutor pode favoritar. A API ainda não aplica essa restrição.

## Produtos (`/products`)

| Rota | Acesso | O que faz |
|---|---|---|
| `GET /` | Público | Produtos ativos de lojas aprovadas |
| `GET /options` | Público | Categorias e tipos de pet para os filtros |
| `GET /:id` | Público | Detalhe do produto |
| `GET /provider` | Parceiro | Produtos do próprio cadastro |
| `POST /`, `PUT /:id` e `DELETE /:id` | Lojista aprovado | Cadastra, edita e exclui. Produto presente em pedido não pode ser excluído |

## Carrinho (`/cart`)

O servidor calcula todos os valores.

| Rota | Acesso | O que faz |
|---|---|---|
| `GET /` | Conta | Consulta. Esvazia o carrinho parado há mais de 30 dias |
| `POST /items` | Tutor | Adiciona. Limite de 50 produtos diferentes e 99 unidades de cada, conforme o estoque |
| `PATCH /items/:itemId` | Conta | Muda a quantidade. Zero remove o item |
| `DELETE /items/:itemId` e `DELETE /` | Conta | Remove um item ou todos |
| `POST /merge` | Tutor | Junta os itens escolhidos antes de entrar na conta |

A resposta traz `items`, `totals` e `warnings`. Cada item informa o preço no momento da adição, o preço atual e se houve mudança. Os avisos indicam, por exemplo, quantidade ajustada ou loja indisponível.

## Pedidos e pagamento (`/orders`)

| Rota | Acesso | O que faz |
|---|---|---|
| `POST /` | Tutor | Cria um pedido por loja a partir do carrinho e reserva o estoque |
| `GET /` | Conta | Pedidos feitos pela conta, com paginação |
| `GET /received` | Parceiro aprovado | Pedidos recebidos, com busca e filtro por situação |
| `PATCH /:id/status` | Lojista aprovado | Avança o pedido ou cancela antes do envio |
| `POST /:orderId/cancel` | Tutor | Cancela o pedido ainda não pago e devolve o estoque |
| `GET /payment-config` | Conta | Informa se o pagamento é simulado ou pelo Mercado Pago |
| `POST /:orderId/pay` | Tutor | Pagamento simulado |
| `POST /:orderId/payment-preference` | Tutor | Abre o pagamento no ambiente de teste do Mercado Pago |
| `GET /:orderId/payment-status` | Tutor | Situação do pagamento |
| `GET /:orderId/receipt` | Tutor | Dados do comprovante de um pedido pago |
| `POST /webhook` | Mercado Pago | Recebe a notificação, com assinatura conferida |

`GET /api/v1/providers/orders` é outro endereço para os pedidos recebidos.

## Parceiros (`/providers`)

| Rota | Acesso | O que faz |
|---|---|---|
| `GET /hotels`, `GET /sitters` e `GET /stores` | Público | Parceiros aprovados, ativos e com perfil completo |
| `GET /:id` | Público | Perfil público. Telefone e endereço só de lojas e hotéis |
| `GET /me` | Parceiro | Dados do próprio cadastro |
| `PUT /me` | Parceiro | Atualiza os dados da conta comercial |
| `PUT /profile` | Parceiro | Atualiza o perfil público |
| `GET /completeness` | Parceiro | Informa o que falta para o perfil ser publicado |
| `GET /me/metrics` | Parceiro | Indicadores próprios |
| `POST /me/resubmit` | Parceiro recusado | Reenvia o cadastro para análise |
| `GET /` | Admin | Todos os parceiros, com os dados de análise |
| `PATCH /:id/status` | Admin | Aprova ou recusa. A recusa exige motivo, enviado por e-mail |

## Serviços (`/providers/services`)

| Rota | Acesso | O que faz |
|---|---|---|
| `GET /` | Hotel ou pet sitter aprovado | Serviços próprios |
| `POST /` e `PUT /:id` | Hotel ou pet sitter aprovado | Cadastra e edita |
| `DELETE /:id` | Hotel ou pet sitter aprovado | Desativa. O histórico é mantido |

Categorias: `BOARDING` (hospedagem), `DAYCARE` (creche), `SITTING` (cuidados) e `WALKING` (passeio).

## Atendimentos (`/appointments`)

| Rota | Acesso | O que faz |
|---|---|---|
| `POST /` | Tutor | Solicita um atendimento. O servidor calcula o valor |
| `POST /:id/pay` | Tutor | Pagamento antecipado simulado |
| `GET /my` | Conta | Atendimentos dos pets da conta |
| `GET /provider` | Parceiro aprovado | Atendimentos recebidos |
| `GET /` | Conta | Atendimentos do tutor ou do parceiro, conforme o perfil |
| `GET /:id` | Conta | Detalhe, somente para o tutor ou o parceiro do atendimento |
| `PATCH /:id/status` | Tutor ou parceiro aprovado | Confirma, recusa, conclui ou cancela, conforme as regras |

Uma reserva aceita até 30 diárias no hotel e até 12 horas no pet sitter. O horário informado pelo pet sitter é conferido e retorna 422 quando o período fica fora dele.

## Avaliações (`/reviews`)

| Rota | Acesso | O que faz |
|---|---|---|
| `GET /` | Público | Avaliações de um produto ou parceiro |
| `GET /summary` | Público | Média, quantidade e distribuição das notas |
| `GET /mine` | Tutor | Avaliação própria de um pedido ou atendimento |
| `POST /` | Tutor | Avalia uma compra ou um atendimento concluído, uma única vez |

## Administração

| Rota | Acesso | O que faz |
|---|---|---|
| `GET /admin/metrics` | Admin | Indicadores da plataforma |
| `GET /users/admin/users` | Admin | Usuários, com filtro por perfil, nome ou e-mail |
| `PATCH /users/admin/users/:id/active` | Admin | Desativa ou reativa uma conta. Contas de administrador não são alteradas |
| `GET /users/admin/evaluations` | Admin | Candidaturas de pet sitter |
| `PATCH /users/admin/evaluations/:id` | Admin | Aprova ou recusa. Ao aprovar, o cadastro passa a `APROVADO`. A recusa exige motivo |

No site, a opção de desativar aparece somente para parceiros aprovados.

## Termos e diagnóstico

| Rota | Acesso | O que faz |
|---|---|---|
| `GET /api/v1/legal/policy` | Público | Versão e data dos termos vigentes |
| `GET /api/health` | Público | Informa se a API acessa o banco |
| `GET /api/metrics` | Admin | Contagem, erros e tempo de resposta por rota |

## Convenções

- **Sessão:** `Authorization: Bearer <jwt>`.
- **Erros:** formato e códigos em [Arquitetura](01-arquitetura.md#padronização).
- **Paginação:** `page` e `limit` na busca. Os totais voltam nos cabeçalhos `X-Total-Count`, `X-Page`, `X-Limit` e `X-Total-Pages`.
