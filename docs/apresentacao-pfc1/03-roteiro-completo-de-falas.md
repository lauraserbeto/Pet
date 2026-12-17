# Roteiro completo de falas — PFC I (15 min, 14 slides atuais)

[← Guia](00-guia-de-preparacao.md) · [Cronograma](02-estrutura-e-cronograma.md) · [Demonstração](05-roteiro-demonstracao.md)

Como usar: este é o texto de referência. **Ninguém precisa decorar palavra por palavra.** Decorem a primeira frase, as palavras em **negrito** (números e termos que não podem sair errados) e a deixa final. O resto pode sair com as palavras de vocês.

As falas **não leem os slides**: cada uma destaca o que importa e deixa a lista na tela para a banca.

Ritmo: até cerca de 2,1 palavras por segundo nos slides e até 1,3 na demonstração, porque a fala divide o tempo com cliques. A contagem de palavras de cada trecho (sem as indicações de ação entre parênteses) está ao lado do tempo e foi conferida por script. **É estimativa: o tempo real só vale depois de cronometrado no ensaio.**

Os nomes da demonstração (tutora **Ana**, cachorros **Thor** e **Mel**) são sugestões; troquem pelos nomes dos dados preparados e mantenham iguais em todas as falas.

---

## Introdução (00:00 → 03:00)

### S1 · Integrante A · Slide 1 · 0:20 · acumulado 00:20 · 39 palavras

**Objetivo:** abrir com segurança e plantar a pergunta que a apresentação vai responder.

> Boa tarde. Nós somos [nomes dos quatro integrantes] e vamos apresentar o Pet+, nosso Projeto Final de Curso, orientado pelo professor Luiz Carlos. Ele nasceu de uma pergunta simples: por que cuidar de um pet exige tantos canais diferentes?

### S2 · Integrante A · Slide 2 · 0:55 · acumulado 01:15 · 112 palavras

**Objetivo:** mostrar que o problema é real e que as soluções atuais resolvem só uma parte.

> O mercado pet brasileiro é grande e segue crescendo: a ABINPET projeta cerca de **82 bilhões de reais para 2026**. E quase todo esse mercado está em pequenos e médios negócios, **98% dos estabelecimentos**. É grande, mas muito fragmentado.
>
> Na rotina do tutor, isso aparece assim: a ração ele compra num site, o hotel ele acha no Instagram, o pet sitter vem de uma indicação no WhatsApp. Nada fica num lugar só.
>
> E as soluções que existem resolvem pedaços. Petz e Cobasi vendem produtos, DogHero e Rover conectam pet sitters, e o Google Maps ajuda a encontrar, mas não agenda e não garante que a avaliação veio de um cliente de verdade.

> ⚠️ Usar o número da ABINPET só se a fonte for confirmada (ver [ajustes, slide 2](01-auditoria-dos-slides.md#slide-2--obrigatório)).

**Deixa para o Integrante B:** "...não garante que a avaliação veio de um cliente de verdade."

### S3 · Integrante B · Slide 3 · 0:30 · acumulado 01:45 · 45 palavras

**Objetivo:** apresentar a proposta e o público, sem ler a lista.

> É nesse espaço que entra o Pet+: uma plataforma web com três frentes, loja, hotéis e pet sitters, e **cinco perfis**, do tutor ao administrador. Pensamos em dois públicos: tutores jovens, com rotina corrida, e pequenos parceiros que têm pouca visibilidade perto das grandes redes.

### S4 · Integrante B · Slide 4 · 0:45 · acumulado 02:30 · 66 palavras

**Objetivo:** transformar as dores em evidência, com os números da pesquisa, e reconhecer o tamanho da amostra.

> Para saber se essas dores eram reais, ouvimos **27 tutores** e um pet shop. Do lado do tutor, **37%** não contratam serviços por desconfiar de profissionais desconhecidos, **55,6%** querem agendar online e **51,9%** querem ver avaliações e comparar preços. Do lado do parceiro, o pet shop pediu organização: clientes, horários e confirmações. É uma amostra pequena, um levantamento exploratório, mas foi ele que definiu nossas prioridades.

### S5 · Integrante B · Slide 5 · 0:30 · acumulado 03:00 · 42 palavras

**Objetivo:** dizer o que o semestre se propôs a entregar.

> Por isso, o objetivo deste semestre foi tirar o Pet+ das telas de demonstração e construir as jornadas de verdade: compra, contratação de serviços com agendamento, avaliações e indicadores, todos ligados ao banco, com moderação dos parceiros e validados por testes automatizados.

**Deixa para o Integrante C:** "...validados por testes automatizados."

> ✅ **Marco 1:** introdução termina em **03:00**. Se passar de 03:20, aplicar o corte C2 nos slides 7 e 8.

---

## Metodologia e referencial (03:00 → 05:20)

### S6 · Integrante C · Slide 6 · 0:25 · acumulado 03:25 · 49 palavras

**Objetivo:** dar a visão do planejamento sem ler a tabela.

> Organizamos esse trabalho em **seis sprints, de agosto a novembro**. Cada uma fechou uma etapa: a base técnica, os pedidos, o checkout, os serviços, o agendamento com avaliações e, no fim, dados reais e testes. Entre a terceira e a quarta, paramos para uma auditoria, que explico já já.

**Ação:** não ler a tabela; apontar a primeira e a última linha.

### S7 · Integrante C · Slide 7 · 0:25 · acumulado 03:50 · 41 palavras

> A base teórica vem da Engenharia de Software: requisitos e regras de negócio rastreáveis até os testes, Scrum, modelagem com casos de uso e diagrama entidade-relacionamento, e uma arquitetura cliente-servidor em camadas, com API REST e controle de acesso por perfil.

### S8 · Integrante C · Slide 8 · 0:30 · acumulado 04:20 · 50 palavras

> Na segurança, usamos JWT, senha guardada só como hash e validação de toda entrada no servidor. Na prática, isso virou React com TypeScript no front-end e uma API própria em Node.js e Express, com PostgreSQL e Prisma, hoje com **18 tabelas**. O Mercado Pago está integrado, mas só em sandbox.

### S9 · Integrante C · Slide 9 · 1:00 · acumulado 05:20 · 95 palavras

**Objetivo:** processo e rastreabilidade, com o ponto mais forte: auditoria e decisões registradas.

> Na metodologia, usamos um Scrum adaptado para quatro pessoas, com tarefas no Notion e todo código entrando por pull request revisado. A pesquisa virou **34 requisitos funcionais, 14 não funcionais** e as regras de negócio, e daí vieram os protótipos no Figma.
>
> E a auditoria que eu mencionei: antes da sprint 4, revisamos tudo o que estava pronto e encontramos regras ambíguas. Por exemplo, no serviço pré-pago, o pagamento vem antes ou depois do aceite do parceiro? Registramos decisões formais antes de continuar e, no fim, fizemos uma fase de estabilização até **22 de novembro**.

**Ênfase:** "paramos para auditar".
**Deixa para o Integrante D:** "...estabilização até 22 de novembro."

---

## Desenvolvimento: qualidade (05:20 → 06:10)

### S10 · Integrante D · Slide 10 · 0:50 · acumulado 06:10 · 73 palavras

**Objetivo:** dar a evidência objetiva de qualidade, com data, e abrir a demonstração.

> E para saber se tudo funciona junto, cada pull request passa pelo GitHub Actions: lint, tipos, testes, build e testes no navegador. Na última execução da main, em **24 de novembro**, foram **561 testes de back-end, 310 de front-end e 101 de ponta a ponta**, todos aprovados. Os testes de integração rodam num PostgreSQL isolado, inclusive com falha no meio de uma transação, e a matriz de rastreabilidade liga os testes aos requisitos.

---

## Demonstração (06:10 → 11:15)

Operação: **Integrante D** no computador o tempo todo. Quem narra fica ao lado da tela, olhando para a banca, e espera o clique acontecer antes de explicar o resultado. Passos, dados e riscos em [05-roteiro-demonstracao.md](05-roteiro-demonstracao.md).

### S11 · Integrante D · Slide 10 → navegador · 0:20 · acumulado 06:30 · 42 palavras

> Mas, em vez de descrever os fluxos, vamos mostrar. Vamos seguir uma jornada só: a da tutora Ana, que vai comprar um produto, contratar um hotel e avaliar o atendimento. E vamos ver também o que o lojista e o hotel enxergam.

**Ação:** alternar para o navegador (janela da tutora, já logada, no Shopping).

### D1 · Integrante A narra · Integrante D opera · Compra · 1:30 · acumulado 08:00 · 117 palavras

> A Ana entra no Shopping. Aqui só aparecem produtos de lojistas aprovados pela moderação. *(produto 1 → adicionar)*
>
> Ela coloca dois itens no carrinho, de duas lojas diferentes. O carrinho fica salvo na conta, então ela pode fechar o navegador e voltar depois. *(produto 2 → adicionar → carrinho → finalizar)*
>
> No checkout, o endereço já está cadastrado e o pagamento é simulado. Foi uma decisão nossa: validar a jornada inteira antes de uma cobrança real. *(confirmar)*
>
> Ao confirmar, o sistema cria **um pedido para cada lojista**, numa transação só: grava os itens, baixa o estoque e limpa o carrinho. Se algum passo falha, nada fica pela metade. *(janela do lojista → Pedidos)*
>
> E esta é a visão do lojista: o pedido chegou, com o endereço de entrega, e ele já pode atualizar o status.

**Deixa para o Integrante B:** "Produto resolvido. Mas a Ana vai viajar e precisa de um lugar para o Thor."

### D2 · Integrante B narra · Integrante D opera · Agendamento · 1:15 · acumulado 09:15 · 92 palavras

> *(Hotéis → hotel preparado)* Ela entra em Hotéis e escolhe um. Aqui aparecem os serviços reais do hotel, o preço da diária e a nota calculada só com avaliações de quem já se hospedou.
>
> *(serviço, Thor, datas)* Ela escolhe o serviço, o pet e as datas, e o total aparece: diária vezes número de dias. Esse cálculo é refeito no servidor.
>
> *(confirmar)* Este hotel cobra no local, então o agendamento nasce **pendente**, esperando o hotel aceitar. Se fosse pré-pago, o pagamento viria antes do aceite. Essa foi uma das decisões que comentamos há pouco.
>
> *(Meus agendamentos)* E a Ana acompanha tudo aqui.

**Deixa para o Integrante C:** "Agora vamos para o outro lado do balcão."

### D3 · Integrante C narra · Integrante D opera · Agenda do hotel · 1:00 · acumulado 10:15 · 76 palavras

> *(janela do hotel → Agenda)* Este é o painel do hotel. O pedido da Ana aparece como pendente, com o pet, o período e o valor. *(confirmar)* O hotel confirma, e o status muda também para a tutora.
>
> *(reserva da Mel, iniciada hoje cedo)* Esta outra reserva, da Mel, a outra cachorra da Ana, começou hoje de manhã. Tem uma regra importante aqui: o parceiro só consegue concluir um atendimento depois que ele começou. Antes disso, a API recusa. *(concluir)*
>
> Concluído. E é essa conclusão que libera a avaliação.

**Deixa para o Integrante D:** "...é essa conclusão que libera a avaliação."

### D4 · Integrante D narra e opera · Avaliação · 1:00 · acumulado 11:15 · 66 palavras

> *(janela da Ana → Meus agendamentos)* De volta à conta da Ana: o atendimento da Mel, agora concluído, mostra a opção de avaliar. *(nota 5 + comentário curto)*
>
> *(perfil público do hotel)* E no perfil público, a média e a quantidade de avaliações já contam essa nota.
>
> Só avalia quem comprou ou foi atendido de verdade, e uma vez por compra ou atendimento. É a nossa resposta para aqueles 37% que não confiam em profissionais desconhecidos.
>
> *(voltar aos slides, slide 11)* Essa foi a jornada completa.

> ✅ **Marco 3:** demonstração termina em **11:15** (limite 11:45).

**Deixa para o Integrante B:** "Essa foi a jornada completa."

---

## Resultados (11:15 → 12:15)

### R · Integrante B · Slides 11 → 12 · 1:00 · acumulado 12:15 · 96 palavras

**Objetivo:** separar com clareza o que foi entregue e o que falta.

> E ela resume o que entregamos neste semestre. A compra com um pedido por lojista e pagamento simulado. A contratação de hotel e pet sitter, com agenda do parceiro e pagamento antecipado e estorno simulados. As avaliações ligadas a atendimentos concluídos. E os painéis com indicadores tirados do banco. Tudo isso está publicado e passa pelo pipeline que mostramos.
>
> *(slide 12)* O que ainda falta validar é o Mercado Pago: a integração existe, mas só em sandbox. E não temos cobrança real, repasse para parceiros nem controle de vagas nos hotéis. Isso ficou fora do escopo deste semestre.

**Deixa para o Integrante A:** "...ficou fora do escopo deste semestre."

---

## Considerações finais (12:15 → 14:15)

### CF1 · Integrante A · Slide 13 · 1:00 · acumulado 13:15 · 95 palavras

> E é daí que partem os próximos passos. Para o PFC II, a primeira prioridade não é criar funcionalidade nova, é validar com pessoas: levar as jornadas para os tutores e o pet shop que participaram da pesquisa, e não ficar só nos testes automatizados.
>
> Depois, três frentes técnicas: terminar a validação do Mercado Pago, criar o controle de capacidade dos hotéis e melhorar a sessão, com renovação de token.
>
> E tem uma pendência que a própria pesquisa apontou e que deixamos para depois de propósito: promoções e descontos, o recurso mais pedido pelos tutores.

**Deixa para o Integrante D:** "...o recurso mais pedido pelos tutores."

### CF2 · Integrante D · Slide 13 → 14 · 1:00 · acumulado 14:15 · 106 palavras

> Olhando para o semestre, o maior aprendizado não foi uma tecnologia. Foi entender que uma tela pronta não é uma funcionalidade pronta. Começamos com interfaces cheias de dados de demonstração, e o trabalho de verdade foi transformar cada uma em uma operação gravada no banco, com a regra no servidor e um teste provando que funciona.
>
> Também aprendemos a parar para auditar o próprio trabalho e a registrar decisões, em vez de cada um interpretar a regra do seu jeito.
>
> Hoje o Pet+ é uma plataforma publicada, testada e com limites que a gente conhece bem. *(slide 14)* Agradecemos a atenção e ficamos à disposição para as perguntas.

> ✅ **Fim previsto: 14:15.** Margem de 45 s.

---

## Transições, em sequência

| De → Para | Última frase de quem sai | Primeira frase de quem entra |
|---|---|---|
| Integrante A → Integrante B (slide 3) | "...não garante que a avaliação veio de um cliente de verdade." | "É nesse espaço que entra o Pet+..." |
| Integrante B → Integrante C (slide 6) | "...validados por testes automatizados." | "Organizamos esse trabalho em seis sprints..." |
| Integrante C → Integrante D (slide 10) | "...estabilização até 22 de novembro." | "E para saber se tudo funciona junto..." |
| Integrante D → Integrante A (demo) | "...o que o lojista e o hotel enxergam." | "A Ana entra no Shopping." |
| Integrante A → Integrante B (demo) | "...precisa de um lugar para o Thor." | "Ela entra em Hotéis e escolhe um." |
| Integrante B → Integrante C (demo) | "Agora vamos para o outro lado do balcão." | "Este é o painel do hotel." |
| Integrante C → Integrante D (demo) | "...é essa conclusão que libera a avaliação." | "De volta à conta da Ana..." |
| Integrante D → Integrante B (slide 11) | "Essa foi a jornada completa." | "E ela resume o que entregamos neste semestre." |
| Integrante B → Integrante A (slide 13) | "...ficou fora do escopo deste semestre." | "E é daí que partem os próximos passos." |
| Integrante A → Integrante D (slide 13) | "...o recurso mais pedido pelos tutores." | "Olhando para o semestre, o maior aprendizado..." |
