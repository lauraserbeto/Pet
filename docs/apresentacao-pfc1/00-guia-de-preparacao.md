# Guia de preparação — Apresentação do PFC I (qui 17/12/2026)

**Limite: 15 minutos. Roteiro planejado: 14:15, com 45 s de margem.**

## Por onde começar

| Se você é... | Leia primeiro | Depois |
|---|---|---|
| **Integrante D** | [Seu roteiro](04-roteiros-individuais/integrante-d.md) | [Demonstração](05-roteiro-demonstracao.md), [Checklist](08-checklist-e-contingencia.md) |
| **Integrante B** | [Seu roteiro](04-roteiros-individuais/integrante-b.md) | [Perguntas](06-perguntas-da-banca.md) P01–P03, P13, P20 |
| **Integrante C** | [Seu roteiro](04-roteiros-individuais/integrante-c.md) | [Cronograma e cortes](02-estrutura-e-cronograma.md) |
| **Integrante A** | [Seu roteiro](04-roteiros-individuais/integrante-a.md) | [Checklist](08-checklist-e-contingencia.md) (computador reserva) |
| **Quem edita o Canva** | [Ajustes nos slides](01-auditoria-dos-slides.md) | — |

## Materiais

| Arquivo | Para quê |
|---|---|
| [01 · Avaliação e ajustes nos slides](01-auditoria-dos-slides.md) | Avaliação dos 14 slides e os textos para trocar à mão no Canva |
| [02 · Cronograma e divisão](02-estrutura-e-cronograma.md) | Tempo de cada slide, marcos, cortes, versão curta e quem fala o quê |
| [03 · Roteiro completo de falas](03-roteiro-completo-de-falas.md) | Texto de todas as falas, com deixas |
| [04 · Roteiros individuais](04-roteiros-individuais/) | Uma ficha por pessoa, para estudar e imprimir |
| [05 · Demonstração](05-roteiro-demonstracao.md) | Jornada da demo, dados a preparar, riscos |
| [06 · Perguntas da banca](06-perguntas-da-banca.md) | 20 perguntas com resposta e dono |
| [07 · Material para a arguição](07-slides-de-apoio.md) | Abas para deixar abertas e mostrar se a banca pedir |
| [08 · Checklist e contingência](08-checklist-e-contingencia.md) | Preparação técnica e o que fazer se algo der errado |
| [09 · Plano de ensaios](09-plano-de-ensaios.md) | Agenda até quinta e critérios de "pronto" |

## Fontes usadas (e limites)

- Slides: PPTX e PDF exportados do Canva (o link do Canva não abriu para a conta conectada). O visual foi conferido no **PDF**: não há sobreposições de texto; as que apareciam no PPTX eram defeito da exportação.
- Documento de especificação v7.2 (22/11/2026), registros das sprints e da estabilização, código do repositório.
- GitHub Actions: execução da `main` de **24/11/2026** (commit `b81730a`): 561 testes de back-end, 310 de front-end e 101 E2E, todos aprovados. Conferido em 14/12.
- Aplicação publicada: páginas públicas conferidas em 14/12 (no ar, API em ~0,7 s, última versão publicada). **Os fluxos logados não foram executados por mim**: exigiriam credenciais e criar dados na produção. Eles foram planejados a partir do código e precisam ser executados pelo grupo na quarta.
- **Os papéis estão como Integrante A, B, C e D.** A equipe decide quem assume cada um (ver [divisão](02-estrutura-e-cronograma.md#divisão-das-falas)).

Nenhum código, dado, slide ou configuração do projeto foi alterado. Só foi criada esta pasta `docs/apresentacao-pfc1/`, sem commit. **Os 14 slides atuais são mantidos**; os ajustes são só de texto, feitos à mão no Canva.

## Diagnóstico

### O que já está bom
- O projeto em si: jornadas reais, publicadas, com regras de negócio no servidor e um CI forte. Isso é mais do que se espera de um PFC I.
- O template e a identidade visual do Pet+ estão bem aplicados.
- O documento acadêmico é honesto sobre limitações; os slides de considerações finais seguem essa linha.
- A narrativa básica (mercado → problema → proposta) está na ordem certa.

### O que precisa ser corrigido antes de quinta (obrigatório)
1. **Slides 11 e 12 desatualizados:** mostram como pendente o que já foi entregue (pré-pagamento e estorno simulados, avaliações, indicadores, CNPJ, senha) e números de outubro. Textos prontos na [avaliação dos slides](01-auditoria-dos-slides.md).
2. **Slide 2:** frase do "3º do mundo" ambígua e fonte da ABINPET sem ano (confirmar a fonte ou retirar o número).
3. **Preparar os dados da demonstração na produção**, principalmente a reserva da Mel que começa antes da apresentação. Sem ela, não dá para mostrar conclusão e avaliação ao vivo.

### O que melhorar se houver tempo (texto no Canva, poucos minutos cada)
- Slide 4: uma linha com os números da pesquisa (37%, 55,6%, 51,9%).
- Slide 9: auditoria antes da Sprint 4 e 34 RF / 14 RNF.
- Slide 10: os números do CI de 24/11.
- Slide 3: "muitos ainda com agendamento manual".
- Vídeo da jornada para contingência.

### O que não vale a pena mexer agora
- **Código, banco e deploy.** Nada de "só um ajuste" até quinta. Congelar a `main` a partir de quarta à noite.
- Refazer o diagrama de arquitetura (o atual serve).
- Atualizar o documento acadêmico v7.2 (a contradição sobre o CNPJ tem resposta pronta: P06).
- Demonstrar o Mercado Pago Sandbox.
- Criar, remover ou reordenar slides, ou mudar o visual. A apresentação foi planejada para os 14 slides atuais.

### Principais riscos na apresentação
| Risco | Probabilidade | Mitigação |
|---|---|---|
| Passar de 15 min | média | Roteiro de 14:15, marcos, cortes C1–C5, dois ensaios ≤ 14:30 |
| Demo travar (internet, login, dados) | média | 3 perfis logados na quinta, hotspot, prints e vídeo, reserva da Mel |
| Banca explorar a amostra pequena e o Vetus | alta | Reconhecer na fala (slide 4) e respostas P01/P02 |
| Contradição slides × documento | média | Slides com data das métricas; P05, P06 |
| Respostas concentradas numa pessoa | média | Donos por tema em [06](06-perguntas-da-banca.md) |
| Pergunta sobre modelo de negócio | média | P04: reconhecer que não está definido |

## Decisões que o grupo precisa tomar (seg à noite)

1. **Aprovar os ajustes de texto** e decidir quem edita o Canva.
2. **Quem opera a demonstração** (sugestão: quem mais conhece o sistema publicado, no papel do Integrante D) e se a demo roda na produção (sugestão: sim).
3. **Quem assume cada papel** (Integrante A, B, C e D) e as 3 frases de contribuição de cada um.
4. **Nomes dos dados de demo** (Ana, Thor, Mel, lojas, hotel) e se o hotel PetPuppy pode ser usado.
5. Se os números da ABINPET ficam (depende de achar a fonte).
6. Perguntar ao orientador se a arguição entra nos 15 minutos.

## Simulação da apresentação pela banca (estimativa, não medição)

Lendo o roteiro como um avaliador, no tempo previsto:

- **00:00–03:00.** Começo claro. O problema fica concreto com os três canais do tutor. A pesquisa dá peso, e reconhecer que a amostra é exploratória evita a primeira pergunta fácil. *Risco:* se o número da ABINPET for dito sem ano, a banca pode anotar.
- **03:00–06:10.** É o trecho mais denso: quatro slides seguidos do Integrante C (6 a 9) e a fala de testes. Nos slides 6, 7 e 8 a fala precisa destacar uma ideia e seguir, sem ler as listas. A auditoria antes da sprint 4 é o ponto que mais transmite maturidade. *Risco:* os números de testes ditos rápido demais não ficam. Falar devagar e deixar o slide mostrar.
- **06:10–11:15.** A demonstração conta uma história, e cada passo prova uma regra (pedido por lojista, preço no servidor, conclusão só após início, avaliação só de concluído). O fechamento com os 37% liga a demo ao problema. *Risco:* esperas de carregamento sem fala; a reserva da Mel precisa existir.
- **11:15–14:15.** Resultados separando entregue, validado e pendente; próximos passos priorizando validação com pessoas. Fechamento curto. *Risco:* soar defensivo nas limitações. O tom é "decidimos", não "não deu tempo".

**Impressão provável de um avaliador:** um projeto tecnicamente acima da média para PFC I, com processo maduro (auditoria, decisões registradas, CI) e honestidade sobre limites. Os pontos que podem pesar contra: validação com usuários fraca (amostra pequena, sem teste com usuários do sistema), ausência de modelo de negócio e diferença de participação entre os integrantes, se as respostas da arguição ficarem concentradas numa pessoa.

## Caminho mais curto até quinta

1. **Hoje (seg):** call de 30 min para as decisões acima. Quem edita o Canva começa pelos obrigatórios.
2. **Ter:** ajustes no Canva feitos, dados da demo criados, ensaio 1 cronometrado.
3. **Qua:** demo duas vezes na produção, vídeo e prints, ensaio geral duas vezes, simulação de banca, reserva da Mel, congelar deploy.
4. **Qui:** logins de manhã, chegar 30 min antes, testar os dois computadores no projetor.
