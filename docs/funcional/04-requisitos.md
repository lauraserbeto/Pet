# 04. Requisitos do Sistema

Requisitos do Pet+ conforme o documento do projeto, versão 7.3. A situação corresponde à versão publicada em 18/12/2026.

**Status:** Implementado, Parcialmente implementado ou Planejado.

As regras citadas estão em [Regras de negócio](03-regras-de-negocio.md), e as rotas, em [Endpoints](../backend/03-api-endpoints.md).

## Requisitos funcionais

| ID | Requisito | Detalhes | Status | Prioridade |
|:---|:---|:---|:---|:---|
| **RF-001** | O visitante deve poder se cadastrar como tutor, lojista, hotel ou pet sitter. | Pede nome completo, e-mail, senha e tipo de perfil. Parceiros informam nome comercial e documento. E-mail ou documento já utilizado e documento inválido são recusados. | Implementado | Alta |
| **RF-002** | O usuário cadastrado deve poder entrar no sistema com e-mail e senha. | O acesso é negado com dados incorretos ou conta desativada. Lojistas e hotéis aguardam a aprovação. Pet sitters entram antes para a candidatura, e parceiros recusados, para corrigir o cadastro. | Implementado | Alta |
| **RF-003** | Após entrar, o usuário deve ser levado à área do seu perfil ou à ação que havia iniciado. | Administradores e parceiros aprovados vão para o painel. O tutor volta à compra ou reserva. O lojista ou hotel recusado vai para a correção, e o pet sitter não aprovado, para a candidatura. | Implementado | Alta |
| **RF-004** | O tutor deve poder cadastrar, consultar, editar e remover seus pets. | Nome e espécie são obrigatórios. As espécies são cachorro, gato e outros. Limite de 10 pets. | Implementado | Alta |
| **RF-005** | O usuário deve poder cadastrar, consultar, editar e remover endereços e definir o principal. | O CEP preenche parte do endereço. O primeiro é o principal. Limite de 5 endereços. | Implementado | Alta |
| **RF-006** | O tutor deve poder atualizar seu nome, telefone e foto de perfil. | Foto em JPEG, PNG ou WebP, até 2 MB. O e-mail não pode ser alterado. | Implementado | Alta |
| **RF-007** | O usuário deve poder trocar sua senha informando a senha atual. | A nova senha deve ser diferente e seguir o RNF-008. Links de recuperação pendentes deixam de funcionar. | Implementado | Alta |
| **RF-008** | O pet sitter deve poder enviar sua candidatura com experiência, fotos do ambiente e questionário. | Três etapas e até 6 fotos. Depois do envio, fica em análise. | Implementado | Alta |
| **RF-009** | O administrador deve poder consultar, aprovar ou recusar cadastros de parceiros. | A recusa exige um motivo, enviado por e-mail. Cadastros reenviados aparecem identificados na fila. | Implementado | Alta |
| **RF-010** | O administrador deve poder analisar, aprovar ou recusar candidaturas de pet sitter. | Mostra a experiência, as fotos e as respostas. A recusa exige um motivo. | Implementado | Alta |
| **RF-011** | O parceiro aprovado deve ter um painel com as funções do seu tipo de negócio. | O lojista acessa produtos e pedidos. O hotel e o pet sitter acessam serviços e agenda. Todos acessam perfil público, dados da conta e financeiro. | Implementado | Alta |
| **RF-012** | O pet sitter deve poder acompanhar sua candidatura e corrigi-la em caso de recusa. | Informa a situação durante a análise. Na recusa, mostra o motivo e mantém as respostas e fotos para novo envio. | Implementado | Média |
| **RF-013** | O visitante ou tutor deve poder consultar os produtos à venda. | Mostra preço, categoria, disponibilidade e loja, com busca e filtros. As notas vêm de avaliações reais. | Implementado | Média |
| **RF-014** | O visitante ou tutor deve poder montar um carrinho, alterar quantidades, remover itens e ver o total. | Os itens escolhidos antes de entrar são mantidos. Aceita até 50 produtos diferentes e 99 unidades de cada, conforme o estoque. Serviços não entram no carrinho. | Implementado | Média |
| **RF-015** | O parceiro deve poder consultar e editar seu perfil comercial. | Reúne nome comercial, telefone, endereço, descrição, fotos e horários. O sistema indica o que falta para publicar o perfil. | Implementado | Média |
| **RF-016** | O usuário deve poder recuperar o acesso por um link enviado ao seu e-mail. | O link vale 1 hora e funciona uma única vez. A resposta não revela se o e-mail está cadastrado. | Implementado | Alta |
| **RF-017** | O parceiro recusado deve poder ver o motivo, corrigir o cadastro e reenviá-lo. | O motivo aparece na tela de correção. Após o reenvio, o cadastro volta para análise. | Implementado | Alta |
| **RF-018** | O tutor deve poder favoritar produtos, hotéis e pet sitters, consultá-los e removê-los. | Os favoritos ficam ligados à conta. O mesmo item não aparece duas vezes. | Implementado | Média |
| **RF-019** | O visitante ou tutor deve poder buscar hotéis e pet sitters. | Aceita nome, cidade ou serviço e permite ordenar. Não há cálculo de distância. | Implementado | Alta |
| **RF-020** | O visitante ou tutor deve poder consultar o perfil público do parceiro, com produtos ou serviços e preços. | Telefone e endereço de lojas e hotéis são públicos. Os do pet sitter só são informados ao tutor após a confirmação do atendimento. | Implementado | Alta |
| **RF-021** | O lojista aprovado deve poder cadastrar, consultar, editar e excluir seus produtos. | Um produto que já faz parte de algum pedido não pode ser excluído. | Implementado | Alta |
| **RF-022** | O tutor deve poder finalizar o carrinho e gerar um pedido para cada loja. | O pedido guarda os itens, os preços e o endereço daquele momento. Não há cobrança de frete. A entrega é combinada com a loja. | Implementado | Alta |
| **RF-023** | O tutor deve poder pagar seus pedidos. | Pagamento simulado ou no ambiente de teste do Mercado Pago. Cobrança real, repasse às lojas e estorno automático de pedidos estão previstos como evolução. | Parcialmente implementado | Alta |
| **RF-024** | O tutor deve poder acompanhar seus pedidos, retomar um pagamento e cancelar um pedido ainda não pago. | O histórico mostra itens, total, endereço e situação. Há avisos no site e comprovante do pedido pago. | Implementado | Alta |
| **RF-025** | O lojista deve poder consultar os pedidos recebidos e atualizar o andamento. | Avança por preparação, envio e conclusão, com confirmação a cada etapa. Pode buscar e filtrar pela situação. | Implementado | Alta |
| **RF-026** | O hotel ou pet sitter aprovado deve poder cadastrar, consultar, editar e desativar seus serviços. | Hospedagem, creche, cuidados ou passeio. Preço por diária no hotel e por hora no pet sitter. | Implementado | Alta |
| **RF-027** | O tutor deve poder solicitar um atendimento para seu pet, acompanhar e cancelar. | Mostra o total antes do envio. Recusa horário ocupado do pet ou do pet sitter e período fora do horário informado pelo pet sitter. O cancelamento é permitido antes do início. O hotel não tem controle de vagas. | Implementado | Alta |
| **RF-028** | O hotel ou pet sitter deve poder consultar sua agenda e confirmar, recusar, cancelar ou concluir atendimentos. | Agenda por dia ou semana. A conclusão só é permitida após o horário de início, e o cancelamento de um atendimento confirmado, antes dele. | Implementado | Alta |
| **RF-029** | O hotel ou pet sitter deve poder escolher entre pagamento presencial e antecipado. | O presencial é o padrão. A mudança vale somente para novas reservas. | Implementado | Alta |
| **RF-030** | O tutor deve poder pagar o atendimento antecipadamente e receber o estorno em caso de recusa ou cancelamento. | Pagamento e estorno integral são simulados e ficam registrados. Cobrança e estorno reais estão previstos como evolução. | Parcialmente implementado | Alta |
| **RF-031** | O tutor deve poder avaliar compras e atendimentos concluídos. | Nota e comentário opcional. O autor aparece com o primeiro nome e a inicial do sobrenome. | Implementado | Média |
| **RF-032** | O administrador deve poder consultar usuários e filtrar por perfil, nome ou e-mail. | Também pode desativar e reativar contas de parceiros aprovados. A conta desativada perde o acesso, e suas ofertas deixam de ser exibidas. | Implementado | Média |
| **RF-033** | O parceiro e o administrador devem poder consultar indicadores de atividade e vendas. | O parceiro vê os próprios dados, e o administrador, os da plataforma. A tela informa que os pagamentos são simulados ou de teste. | Implementado | Média |
| **RF-034** | O visitante deve aceitar os Termos de Uso e a Política de Privacidade para criar a conta. | O sistema guarda a data e a versão dos textos aceitos. Contas anteriores a esse registro podem não ter essas informações. | Implementado | Alta |

**Diferenças conhecidas na API:**

- **RF-018:** o site permite favoritar somente ao tutor. A API ainda aceita outros perfis conectados.
- **RF-032:** o site mostra a opção de desativar somente para parceiros aprovados. A API aceita qualquer conta que não seja de administrador.

## Requisitos não funcionais

Resultados da execução de 18/12/2026, commit `45ccee4`.

| ID | Requisito | Métrica e verificação | Status | Prioridade |
|:---|:---|:---|:---|:---|
| **RNF-001** | O sistema deve permitir que cada usuário acesse somente as funções do seu perfil e os seus próprios dados. | 100% das rotas privadas testadas recusam quem não entrou na conta, e 100% das restritas recusam perfis não autorizados. Teste automático de 69 rotas privadas, das quais 39 são restritas por perfil. | Implementado | Alta |
| **RNF-002** | O sistema deve se adaptar a celulares e computadores. | Nenhuma rolagem lateral nas telas verificadas, com 390 e 1280 pixels. Compra, reserva, agenda, avaliação e cadastro. As demais telas ainda não têm essa medição. | Parcialmente implementado | Alta |
| **RNF-003** | O sistema deve permitir concluir as principais jornadas com orientação clara em cada etapa. | 100% das jornadas automatizadas concluídas sem erro, em 101 testes no navegador. A versão atual ainda não passou por teste de usabilidade com usuários. | Parcialmente implementado | Alta |
| **RNF-004** | O sistema deve funcionar pela web, sem instalação. | Jornadas principais no Chrome, no Edge e no Firefox. Testes automáticos no Chromium e teste manual da equipe no Firefox. O Safari ainda não foi testado. | Implementado | Alta |
| **RNF-005** | O código deve ser organizado por responsabilidades, para facilitar a manutenção. | Nenhum erro na análise do código e na verificação de tipos, executadas pelo GitHub Actions a cada alteração proposta para a versão principal. | Implementado | Média |
| **RNF-006** | O sistema deve receber novas funções sem prejudicar as existentes. | 100% dos testes existentes aprovados após a inclusão de uma função. Verificado com o cancelamento de pedido pelo tutor, em 18/12/2026. A inclusão de um novo perfil ainda não foi avaliada. | Parcialmente implementado | Média |
| **RNF-007** | O sistema deve exigir uma sessão válida nas áreas privadas. | A sessão dura no máximo 1 dia, e uma conta desativada perde o acesso na ação seguinte. Testes com sessão ausente, inválida e de conta desativada. | Implementado | Alta |
| **RNF-008** | O sistema deve exigir senhas seguras e guardá-las de forma protegida. | Mínimo de 8 caracteres, uma letra maiúscula e um número, com hash bcrypt de custo 12. Testes no cadastro, na troca e na recuperação. | Implementado | Alta |
| **RNF-009** | O sistema deve proteger os dados pessoais e expor somente o necessário. | Nenhuma página pública exibe documento, e-mail ou senha, nem telefone ou endereço de pet sitter. A exclusão da conta e a cópia dos dados ainda dependem de pedido à equipe. | Parcialmente implementado | Alta |
| **RNF-010** | O sistema deve manter pedidos, estoque e pagamentos corretos mesmo com falhas ou ações simultâneas. | Dois tutores que disputam a última unidade geram um único pedido. Pagamento confirmado mais de uma vez tem um único efeito. Uma falha na compra não altera estoque nem carrinho. | Implementado | Alta |
| **RNF-011** | O sistema deve permitir identificar e investigar falhas de funcionamento. | 100% das requisições recebem um identificador, e a consulta de saúde informa se o banco está acessível. O envio de erros ao Sentry é opcional. | Implementado | Média |
| **RNF-012** | O sistema deve ser verificado por testes automatizados antes de cada publicação. | 1.030 testes aprovados: 594 na API, 335 no site e 101 no navegador. Cobertura de linhas de 91,64% na API e 61,23% no site. | Implementado | Alta |
| **RNF-013** | O sistema deve ser acessível a pessoas com deficiência nas telas essenciais. | Nenhuma violação séria ou crítica da WCAG 2.1, níveis A e AA, nas telas verificadas, com 390, 768 e 1280 pixels. Nem todas as telas são cobertas, e não houve avaliação com leitor de tela. | Parcialmente implementado | Alta |
| **RNF-014** | O sistema deve manter chaves de acesso fora do código e permitir recriar a estrutura do banco de dados. | As chaves ficam no ambiente de hospedagem. O GitHub Actions recria o banco a partir das migrations a cada alteração proposta para a versão principal. A cópia de segurança dos dados depende do serviço de hospedagem. | Implementado | Alta |
