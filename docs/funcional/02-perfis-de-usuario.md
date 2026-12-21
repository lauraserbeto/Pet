# 02. Perfis de Usuário

O Pet+ tem cinco perfis, identificados pelo `role_id`. As permissões são conferidas pelo servidor, mesmo quando a opção não aparece na tela.

| `role_id` | Perfil | O que faz | Quando pode entrar |
|:---|:---|:---|:---|
| 1 | Administrador | Analisa parceiros e candidaturas, consulta usuários e indicadores e desativa contas de parceiros aprovados | Conta criada pela equipe |
| 2 | Lojista | Gerencia produtos, pedidos recebidos e perfil comercial | Após a aprovação |
| 3 | Hotel | Gerencia serviços por diária, forma de pagamento, agenda e perfil comercial | Após a aprovação |
| 4 | Pet sitter | Gerencia serviços por hora, forma de pagamento, agenda e perfil comercial | Logo após o cadastro, para enviar a candidatura |
| 5 | Tutor | Cadastra pets, compra produtos, contrata serviços e avalia | Logo após o cadastro |

O parceiro recusado também entra na conta, somente para corrigir e reenviar o cadastro ou a candidatura.

## Matriz de acesso

| Recurso | Visitante | Tutor | Lojista | Hotel | Pet sitter | Administrador |
|:---|:---|:---|:---|:---|:---|:---|
| Consultar produtos, parceiros e avaliações | Sim | Sim | Sim | Sim | Sim | Sim |
| Gerenciar a própria conta | Não | Sim | Sim | Sim | Sim | Sim |
| Gerenciar pets | Não | Próprios | Não | Não | Não | Não |
| Comprar, pagar e cancelar pedido não pago | Não | Próprios | Não | Não | Não | Não |
| Contratar e pagar atendimentos | Não | Próprios | Não | Não | Não | Não |
| Avaliar compras e atendimentos | Não | Próprios | Não | Não | Não | Não |
| Gerenciar produtos e pedidos recebidos | Não | Não | Próprios | Não | Não | Não |
| Gerenciar serviços e agenda | Não | Não | Não | Próprios | Próprios | Não |
| Editar perfil comercial e ver indicadores próprios | Não | Não | Próprios | Próprios | Próprios | Não |
| Enviar candidatura | Não | Não | Não | Não | Própria | Não |
| Analisar parceiros e candidaturas | Não | Não | Não | Não | Não | Sim |
| Consultar usuários e indicadores da plataforma | Não | Não | Não | Não | Não | Sim |

"Próprios" indica que a pessoa acessa somente os seus registros. Parceiros precisam estar aprovados para vender ou atender.
