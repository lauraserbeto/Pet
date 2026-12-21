# 03. Regras de Negócio e Estados

As regras seguem o documento do projeto, versão 7.3. Os requisitos citados estão em [Requisitos](04-requisitos.md).

## Regras de negócio

| ID | Regra | Detalhes | Requisitos |
|:---|:---|:---|:---|
| **RNE-001** | Cada e-mail identifica uma única conta, e contas de administrador não são abertas ao público. | O público pode abrir contas de tutor, lojista, hotel ou pet sitter. | RF-001 |
| **RNE-002** | Lojas e hotéis se identificam por CNPJ; pet sitters, por CPF ou CNPJ. Um documento identifica um único parceiro. | Vale mesmo com pontuação diferente. A conferência usa os dígitos verificadores e não comprova a situação em órgãos oficiais. | RF-001 |
| **RNE-003** | O parceiro só vende ou atende depois de aprovado pela administração. | Todo cadastro começa pendente. Em análise ou correção, não recebe pedidos nem solicitações. | RF-002, RF-009, RF-011, RF-017, RNF-001 |
| **RNE-004** | Somente a administração aprova ou recusa parceiros e candidaturas de pet sitter. | O pet sitter é aprovado pela análise da candidatura. | RF-009, RF-010, RNF-001 |
| **RNE-005** | O pet sitter só é habilitado após a avaliação de sua experiência, do ambiente e do questionário. | Cada pet sitter tem uma candidatura em análise por vez. | RF-008, RF-010, RF-012 |
| **RNE-006** | Somente loja aprovada vende produtos, e produtos de loja não aprovada não são ofertados. | Vale também para loja com conta desativada. | RF-013, RF-021, RNF-001 |
| **RNE-007** | Somente hotel ou pet sitter aprovado oferece serviços, e cada parceiro administra apenas os seus. | Um serviço retirado de oferta permanece no histórico. | RF-020, RF-026, RNF-001 |
| **RNE-008** | Só podem ser vendidos produtos ativos e com estoque disponível. | A quantidade não pode superar o estoque no momento da compra. | RF-014, RF-022 |
| **RNE-009** | Cada pedido pertence a uma única loja, e o estoque é reservado quando o pedido é feito. | Produtos de lojas diferentes geram pedidos separados. O cancelamento devolve os itens ao estoque. | RF-022, RNF-010 |
| **RNE-010** | O pedido passa por pagamento, preparação, envio e conclusão, e só pode ser cancelado antes do envio. | O tutor cancela enquanto não pagou. A loja cancela até a preparação, exceto quando o pagamento foi iniciado no Mercado Pago. | RF-023, RF-024, RF-025 |
| **RNE-011** | Somente tutores compram produtos e contratam serviços. | Visitantes podem montar um carrinho, mas precisam entrar como tutor para comprar. | RF-003, RF-014, RF-022, RF-027 |
| **RNE-012** | Toda recusa de parceiro tem um motivo e admite nova análise após a correção. | O reenvio não garante a aprovação. | RF-009, RF-010, RF-012, RF-017 |
| **RNE-013** | O atendimento segue a forma de pagamento vigente na reserva, presencial ou antecipada, e a recusa ou o cancelamento de um atendimento pago gera estorno integral. | Mudar a forma de pagamento não afeta reservas anteriores. No presencial, o parceiro confirma ou recusa. No antecipado, responde depois do pagamento. Uma reserva antecipada não paga até o início pode ser encerrada pelo tutor ou pelo parceiro. | RF-027, RF-028, RF-029, RF-030 |
| **RNE-014** | O hotel cobra por diária, com mínimo de uma; o pet sitter cobra por hora iniciada, com mínimo de uma. | Um atendimento de 90 minutos corresponde a duas horas. Entrada e saída no mesmo dia correspondem a uma diária. | RF-026, RF-027 |
| **RNE-015** | Só avalia quem comprou ou foi atendido, após a conclusão, e uma única vez por produto do pedido ou por atendimento. | A nota vai de 1 a 5. É diferente da análise da candidatura, feita pela administração. | RF-031 |
| **RNE-016** | O pet sitter só aparece nas buscas com candidatura aprovada, perfil completo e serviço ativo. | O perfil completo reúne descrição, telefone, cidade, CEP e ao menos uma modalidade de atuação. | RF-008, RF-010, RF-019 |
| **RNE-017** | Pet com atendimento em andamento não pode ser removido, nem o único endereço do tutor com pedido em andamento. | Um pet já atendido deixa a lista, mas continua no histórico. Ao remover o endereço principal, outro assume essa posição. | RF-004, RF-005 |
| **RNE-018** | O pedido só é considerado pago após a confirmação do pagamento, que vale uma única vez. | A loja não pode marcar um pedido como pago. O valor confirmado deve ser igual ao do pedido. | RF-023, RNF-010 |

## Estados do parceiro

| Estado | Significado | Próximo passo |
|:---|:---|:---|
| `PENDENTE` | Cadastro novo, em análise | Aprovar ou recusar |
| `EM_REVISAO` | Cadastro corrigido e reenviado | Aprovar ou recusar |
| `REJEITADO` | Recusado, com motivo | O parceiro corrige e reenvia, ou a administração aprova |
| `APROVADO` | Pode vender ou atender | Não muda de estado |

- Lojista e hotel com cadastro pendente ou em revisão ainda não entram na conta.
- O pet sitter entra logo após o cadastro, para enviar a candidatura.
- O parceiro recusado entra somente para corrigir o cadastro.
- Suspender um parceiro é **desativar a conta** (`is_active`), e não mudar o estado do cadastro.

## Candidatura do pet sitter

1. O pet sitter envia experiência, fotos e questionário. A candidatura fica `PENDING`.
2. A administração analisa.
3. Se aprovada, passa a `APPROVED`, e o cadastro do parceiro, a `APROVADO`.
4. Se recusada, passa a `REJECTED`, com motivo. O pet sitter corrige e envia uma nova candidatura.

## Quem aparece na busca

O parceiro precisa estar aprovado, com a conta ativa e com o perfil completo:

| Exigência | Loja | Hotel | Pet sitter |
|:---|:---|:---|:---|
| Descrição, telefone, cidade e CEP | Sim | Sim | Sim |
| Ao menos um serviço ativo | Não | Sim | Sim |
| Ao menos uma foto na galeria | Não | Sim | Não |
| Ao menos uma modalidade de atuação | Não | Não | Sim |

Foto de perfil, horários e, no hotel, três fotos, animais aceitos e comodidades são recomendados, mas não obrigatórios.

## Estados do pedido

| De | Para | Quem |
|:---|:---|:---|
| `AGUARDANDO_PAGAMENTO` | `PAGO` | Confirmação do pagamento |
| `AGUARDANDO_PAGAMENTO` | `CANCELADO` | Tutor ou loja |
| `PAGO` | `PREPARANDO` | Loja |
| `PREPARANDO` | `ENVIADO` | Loja |
| `PAGO` ou `PREPARANDO` | `CANCELADO` | Loja |
| `ENVIADO` | `CONCLUIDO` | Loja |

- A API também aceita passar de `PAGO` direto para `ENVIADO`.
- A loja não cancela pedido com pagamento iniciado no Mercado Pago. O caso precisa ser conferido antes.
- Quando o tutor cancela um pedido com pagamento iniciado no Mercado Pago, o sistema confere se há pagamento antes de devolver o estoque.
- `CONCLUIDO` e `CANCELADO` são finais.

## Estados do atendimento

| De | Para | Quem | Condição |
|:---|:---|:---|:---|
| `PENDENTE` | `CONFIRMADO` ou `RECUSADO` | Parceiro | Pagamento presencial |
| `PENDENTE` | `AGUARDANDO_CONFIRMACAO` | Pagamento | Pagamento antecipado |
| `AGUARDANDO_CONFIRMACAO` | `CONFIRMADO` ou `RECUSADO` | Parceiro | Já pago |
| `PENDENTE` ou `AGUARDANDO_CONFIRMACAO` | `CANCELADO` | Tutor | Antes do início |
| `CONFIRMADO` | `CANCELADO` | Tutor ou parceiro | Antes do início |
| `CONFIRMADO` | `CONCLUIDO` | Parceiro | Depois do início |

- Uma reserva antecipada não paga pode ser cancelada pelo tutor ou recusada pelo parceiro depois do horário de início.
- Um mesmo pet não pode ter dois atendimentos no mesmo período. O pet sitter também não. O hotel não tem essa verificação nem controle de vagas.
- Uma reserva aceita até 30 diárias no hotel e até 12 horas no pet sitter.
- A reserva deve estar dentro do horário informado pelo pet sitter. Sem horário informado, não há restrição. O horário do hotel não limita a reserva.

## Conta e senha

- O e-mail não muda depois do cadastro.
- Telefone no formato `(XX) XXXXX-XXXX` ou `(XX) XXXX-XXXX`.
- Foto em JPEG, PNG ou WebP, até 2 MB.
- Senha com no mínimo 8 caracteres, uma letra maiúscula e um número.
- A troca exige a senha atual, e a nova deve ser diferente. Links de recuperação pendentes são cancelados.

## Endereços

- Máximo de 5 por conta. O primeiro é o principal, e só existe um principal.
- Complemento é opcional. Os demais campos são obrigatórios.
- O CEP é conferido no ViaCEP. Se o serviço estiver fora do ar, o cadastro continua.
- O único endereço não pode ser removido com pedido em `AGUARDANDO_PAGAMENTO`, `PAGO`, `PREPARANDO` ou `ENVIADO`.
- Ao remover o principal, o mais recente assume a posição.
- O pedido guarda uma cópia do endereço. Alterar ou remover o endereço não muda pedidos feitos.

## Pets

- Máximo de 10 por tutor. Somente o tutor vê e edita os seus.
- Peso maior que 0 e até 200 kg. A data de nascimento não pode ser futura.
- A remoção é bloqueada com atendimento em `PENDENTE`, `AGUARDANDO_CONFIRMACAO` ou `CONFIRMADO`, mesmo com a data vencida.
- Sem atendimentos, o pet é apagado. Com histórico encerrado, é arquivado: sai da lista e do limite, e o histórico continua disponível.

## Favoritos

- Produtos, hotéis e pet sitters podem ser favoritados. No site, somente pelo tutor.
- O mesmo item não aparece duas vezes.
- Itens excluídos deixam de aparecer na lista.

## Carrinho

- Sem entrar na conta, os itens ficam no navegador. Ao entrar como tutor, são juntados ao carrinho da conta.
- Até 50 produtos diferentes e 99 unidades de cada, conforme o estoque. Se a quantidade passar do limite, é ajustada e a pessoa é avisada.
- O preço da adição é guardado, e uma mudança de preço é informada.
- O servidor calcula os totais.
- O carrinho parado há mais de 30 dias é esvaziado na consulta seguinte.
- O estoque só é reservado quando o pedido é criado.
