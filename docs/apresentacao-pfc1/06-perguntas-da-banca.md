# Perguntas prováveis da banca

[← Guia](00-guia-de-preparacao.md) · [Material para a arguição](07-slides-de-apoio.md)

A arguição é **separada** dos 15 minutos: as orientações recebidas não dizem que as perguntas entram nesse tempo. **Confirmar com o orientador até terça.** Se entrarem, usar a [versão de contingência](02-estrutura-e-cronograma.md#versão-de-contingência--1230).

## Como nos organizamos na arguição

- **Quem responde:** o "dono" de cada tema na tabela abaixo. Se a pergunta for para o grupo, o dono responde em até 40 segundos e, se for o caso, outra pessoa **complementa com um fato**, não repete.
- **Sinal para complementar:** olhar para quem respondeu e esperar a pessoa terminar. Ninguém interrompe.
- **Não sabe?** "Não sei responder isso com segurança agora; o que posso dizer é..." Isso é melhor do que inventar. Nunca dizer um número que não esteja neste documento ou nos registros.
- **Ninguém responde tudo.** O Integrante D é a referência técnica, mas o B responde pesquisa, requisitos e regras; o C responde arquitetura e banco; o A responde escolhas de tecnologia, carrinho e checkout.
- **Apoio:** se for útil mostrar algo, o Integrante D abre o material já deixado em abas (ver [07](07-slides-de-apoio.md)): documento em PDF, GitHub Actions ou Swagger.

## Pontos vulneráveis para estudar antes

1. Amostra da pesquisa (27 tutores, 1 pet shop) e o fato de o pet shop já usar o sistema Vetus — P01, P02.
2. O recurso mais pedido (promoções e descontos, 63%) não existe — P03.
3. Não há modelo de negócio definido — P04.
4. O documento acadêmico tem números e afirmações diferentes dos slides (testes, CNPJ) — P05, P06.
5. Pagamentos todos simulados ou sandbox — P08.
6. Sem controle de vagas de hotel — P10.
7. Token JWT no `localStorage`, sem renovação — P12.
8. "561 testes" não é cobertura — P14.

## Perguntas

Classificação qualitativa: **Probabilidade** (alta / média / baixa) · **Dificuldade** (fácil / média / difícil), considerando o que está nos slides e no documento.

<a id="p01"></a>
### P01 · A pesquisa com 27 tutores e 1 fornecedor é suficiente? — Integrante B · alta · média
**Por que surge:** amostra pequena e por conveniência; um único parceiro.
**Resposta:** "Não é uma amostra representativa, e a gente não apresenta como validação de mercado. Ela foi um levantamento exploratório: serviu para priorizar funcionalidades, como agendamento online e avaliações. A validação com usuários reais, inclusive voltando aos participantes, é a primeira prioridade do PFC II."
**Base:** doc p. 19–20.
**Complementares:** "Como selecionaram os participantes?" — responder só o que se sabe de fato (canal em que o questionário circulou). **Integrante B: confirmar como foi divulgado.**

<a id="p02"></a>
### P02 · Se o pet shop já usa um sistema de agenda (Vetus), por que usaria o Pet+? — Integrante B · média · difícil
**Por que surge:** está no documento (p. 20) e enfraquece "agendamento manual".
**Resposta:** "Esse pet shop já tem gestão interna, e o que ele não tem é visibilidade: a divulgação é por rede social, indicação e panfleto. O Pet+ coloca o parceiro numa vitrine junto com outros serviços, com avaliações verificadas. E ele mesmo disse que o interesse é condicionado, então não tratamos isso como adesão garantida. Pequenos parceiros sem sistema, como pet sitters autônomos, ganham também a parte de agenda."
**Complementares:** "E integração com o Vetus?" — "Não está no escopo; seria uma evolução a estudar."

<a id="p03"></a>
### P03 · O recurso mais pedido foi promoções e descontos (63%). Por que não fizeram? — Integrante B · média · média
**Resposta:** "Decidimos priorizar o que sustenta a confiança e a transação, que são compra, agendamento e avaliação, e registramos formalmente que frete, cupom e desconto ficariam fora deste semestre. Desconto sem regra de quem paga a diferença e sem pagamento real geraria valores inconsistentes. Está nos próximos passos."
**Base:** doc p. 82 (decisões formais: ausência de frete, cupom e desconto PIX); commit E-06.

<a id="p04"></a>
### P04 · Como o Pet+ se sustenta? Qual é o modelo de negócio? — Integrante A · média · difícil
**Por que surge:** marketplace sempre levanta essa pergunta; **o documento não define modelo de receita**.
**Resposta:** "O foco do PFC I foi a viabilidade técnica das jornadas, e não definimos ainda o modelo de receita. As alternativas comuns para esse tipo de plataforma são comissão por transação ou assinatura para parceiros. Hoje não existe cobrança nem repasse, então essa decisão faz parte do PFC II, junto com a validação com parceiros."
**Não fazer:** inventar percentuais de comissão.

<a id="p05"></a>
### P05 · O documento fala em 119 testes; os slides em 561 + 310 + 101. Por quê? — Integrante D · média · fácil
**Resposta:** "Os 119 são o recorte da matriz de rastreabilidade, executado em 14 de outubro e registrado no documento. Depois disso, a suíte cresceu nas sprints 4 e 5 e na estabilização. Os números do slide são da última execução do CI na main, em 24 de novembro, commit b81730a, e podem ser conferidos no GitHub Actions."
**Apoio:** aba do GitHub Actions com a execução de 24/11.

<a id="p06"></a>
### P06 · O documento diz que o CNPJ só confere 14 dígitos. Está validado ou não? — Integrante D · baixa · média
**Por que surge:** a seção 25 do documento (p. 79–80) não foi atualizada, mas a p. 12 diz que foi.
**Resposta:** "Está validado: dígitos verificadores, inclusive o formato alfanumérico novo, conforme o manual da Receita, entregue em 20 de novembro. A seção de segurança do documento ficou com o texto anterior, e vamos corrigir na próxima versão."

<a id="p07"></a>
### P07 · Qual é o diferencial em relação a Petz, DogHero e Google Maps? — Integrante A · alta · fácil
**Resposta:** "Juntar produto e serviço com a mesma conta e o mesmo pet, e avaliação que só existe se a compra ou o atendimento foi concluído. Os concorrentes fazem uma parte cada. O nosso foco também é o pequeno parceiro, que tem painel próprio."
**Complementar:** "Grandes redes não podem fazer isso?" — "Podem, e o nosso diferencial não é tecnológico, é de posicionamento para pequenos negócios. Isso precisa ser validado com parceiros."

<a id="p08"></a>
### P08 · O pagamento funciona de verdade? — Integrante A · alta · média
**Resposta:** "Não há cobrança real. Produtos têm pagamento simulado e uma integração com o Mercado Pago em sandbox, que verifica a assinatura do webhook e evita efeito duplicado, mas ainda falta validar no ambiente publicado. Agendamentos pré-pagos têm pagamento e estorno simulados. Começar simulado foi uma decisão: validar a jornada inteira antes de lidar com dinheiro."
**Base:** doc p. 11, 80, 83. **Dono técnico do detalhe do webhook:** Integrante D.

<a id="p09"></a>
### P09 · Como garantem que o preço e o estoque não são manipulados? — Integrante C · média · média
**Resposta:** "O preço do agendamento é calculado no servidor: preço do serviço vezes diárias ou horas, e a política de cobrança é gravada no agendamento. No pedido, o estoque é conferido dentro da transação e a baixa só acontece se ainda houver quantidade, numa operação condicional no banco. Se não houver, o pedido inteiro é desfeito."
**Base:** `CreateAppointmentUseCase.js`, `ProductRepository.decrementStock` (`updateMany` com `stock_quantity >= quantidade`).

<a id="p10"></a>
### P10 · Dois tutores podem reservar a última vaga do hotel? — Integrante C · média · difícil
**Resposta:** "Hoje não existe controle de vagas de hotel: ele aceita vários pets ao mesmo tempo, e a capacidade não é modelada. O que o sistema impede é o mesmo pet ou o mesmo pet sitter em dois agendamentos ativos no mesmo período, com bloqueio na transação para duas reservas simultâneas. Capacidade de hotel está nas limitações e nos próximos passos."
**Base:** comentário do `CreateAppointmentUseCase` (regra P2, lock por pet e por sitter); doc p. 83.

<a id="p11"></a>
### P11 · Por que trocaram o Supabase por uma API própria? — Integrante C · média · fácil
**Resposta:** "Precisávamos controlar regras que não cabem bem só no banco: transação de pedido com estoque, máquina de estados de agendamento, permissões por perfil e propriedade. Com a API própria, essa regra fica testável e num lugar só. O custo foi reescrever contratos e integrar telas que já existiam."
**Base:** doc p. 81–82.

<a id="p12"></a>
### P12 · O token fica no localStorage? E se houver XSS? — Integrante D · baixa · difícil
**Resposta:** "Sim, é uma limitação conhecida. Para reduzir o risco, publicamos uma política de segurança de conteúdo que só permite scripts do próprio site. A alternativa, refresh token em cookie httpOnly, exige mudar autenticação no back e no front, com proteção CSRF entre Vercel e Railway. Avaliamos e deixamos para o PFC II. O token expira em um dia e a conta desativada perde o acesso na requisição seguinte."
**Base:** registro E-35 (cabeçalho CSP conferido em produção em 14/12); doc p. 78, 84.

<a id="p13"></a>
### P13 · Como tratam dados pessoais? E a LGPD? — Integrante B · média · média
**Resposta:** "Coletamos o necessário para cada perfil. CPF e CNPJ nunca voltam nas respostas públicas, senhas só como hash, logs e Sentry filtram senha e token, e registramos data e versão dos termos aceitos. Não fizemos uma avaliação formal de conformidade com a LGPD, como relatório de impacto, e isso seria necessário antes de uso real."
**Base:** doc p. 12, 79; SEC-1, E-10.

<a id="p14"></a>
### P14 · 561 testes significam o quê? Qual é a cobertura? — Integrante D · média · média
**Resposta:** "Não medimos cobertura de linhas, então não vou citar porcentagem. Os testes cobrem as regras das jornadas, os testes de integração rodam contra um PostgreSQL isolado, inclusive falha no meio da transação e concorrência, e os E2E passam pelo navegador. Aprovação mostra o comportamento nos cenários testados, não a validação integral de cada requisito; por isso temos a matriz de rastreabilidade."
**Base:** doc p. 75–77.

<a id="p15"></a>
### P15 · O sistema é acessível? — Integrante D · média · média
**Resposta:** "Fizemos correções concretas: idioma da página, foco preso em modais, rótulos em botões de ícone e formulários, contraste. Temos uma verificação automática que reprova violações sérias nas páginas públicas, no checkout e no painel, em tela de computador e de celular. Isso não cobre todas as telas nem substitui teste com usuários com deficiência."
**Base:** registro E-34. **Integrante D: revisar o alcance exato antes.**

<a id="p16"></a>
### P16 · Por que web e não aplicativo? — Integrante A · média · fácil
**Resposta:** "Web alcança tutor e parceiro sem instalação e com um código só, e a interface é responsiva. Os protótipos mobile já existem no Figma; um app seria uma evolução depois de validar as jornadas."
**Base:** doc p. 18.

<a id="p17"></a>
### P17 · O que cada um fez? — cada um responde por si · alta · fácil
Cada integrante prepara **3 frases**: o que fez, um exemplo concreto e uma dificuldade. A base é o histórico de tarefas das sprints (`docs/Sprints/`) e a seção 3 do documento. Combinem antes para que as respostas não se contradigam nem se sobreponham.

**Se a banca notar diferença de participação** (por exemplo, no número de commits): respondam com o que for verdade para o grupo, como tarefas feitas em pareamento ou integradas por uma pessoa, apontando as tarefas próprias de cada um nas sprints.

<a id="p18"></a>
### P18 · O que muda do PFC I para o PFC II? — Integrante A · alta · fácil
**Resposta:** a fala CF1. Ordem: validação com usuários → Mercado Pago publicado → capacidade de hotel → renovação de sessão → promoções.

<a id="p19"></a>
### P19 · Por que todas as sprints aparecem como concluídas se ainda há pendências? — Integrante C · baixa · média
**Resposta:** "As sprints entregaram o que foi planejado para elas, mas a gente não trata o fim de uma sprint como prova de todos os critérios. Por isso fizemos a auditoria antes da sprint 4 e a estabilização no fim, e separamos no slide de resultados o que está entregue, validado e pendente."
**Base:** doc p. 10.

<a id="p20"></a>
### P20 · Qual foi a decisão de projeto mais difícil? — Integrante B · média · fácil
**Resposta sugerida:** a ordem entre pagamento e aceite no agendamento pré-pago (DEC-A): "Se o parceiro aceitasse antes de pagar, ele poderia reservar o horário de alguém que nunca paga; se o tutor pagasse antes, precisávamos de estorno quando o parceiro recusasse. Escolhemos pagamento antes do aceite, com estorno na recusa."
**Base:** `PAUTA-FASE-0-DECISOES-ESTABILIZACAO.md`, `appointmentStatus.js`.
