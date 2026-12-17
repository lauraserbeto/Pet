# Avaliação dos slides e ajustes para fazer no Canva

[← Guia](00-guia-de-preparacao.md) · [Cronograma](02-estrutura-e-cronograma.md) · [Roteiro de falas](03-roteiro-completo-de-falas.md)

**Princípio:** os 14 slides ficam como estão, na mesma ordem e com o mesmo visual. As mudanças abaixo são de **texto**, feitas à mão no Canva. A apresentação foi planejada para funcionar com os slides atuais; os ajustes corrigem informação desatualizada e reforçam pontos que a banca vai valorizar.

Fontes: PDF exportado do Canva (visual conferido: sem sobreposições), documento de especificação v7.2, registros das sprints, código e o CI da `main` no GitHub Actions (execução de 24/11/2026, commit `b81730a`), conferidos em 14/12.

## Resumo

| Prioridade | Slides | Tempo estimado no Canva |
|---|---|---|
| **Obrigatório** (informação errada ou desatualizada) | 2, 11, 12 | ~25 min |
| **Recomendado** (reforça a defesa, pouco esforço) | 3, 4, 9, 10 | ~20 min |
| **Opcional** | 6, 13 | ~10 min |
| Manter como está | 1, 5, 7, 8, 14 | — |

Nenhum slide precisa ser criado, removido ou reordenado. A demonstração entra **depois do slide 10**, trocando para o navegador, sem slide próprio.

## Avaliação slide a slide

| Slide | Assunto | Avaliação | Ajuste | Prioridade |
|---|---|---|---|---|
| 1 | Capa | Bom | — | — |
| 2 | Justificativa | Bom conteúdo; uma frase ambígua e sem ano da fonte | Reescrever o 1º tópico | **Obrigatório** |
| 3 | Escopo e público | Bom; "agendamento manual" conflita com a pesquisa | Trocar 4 palavras | Recomendado |
| 4 | Problemática | Correto, mas sem nenhum número da pesquisa | Acrescentar 1 linha com os números | Recomendado |
| 5 | Objetivos | Bom | — | — |
| 6 | Cronograma | Tabela pequena para projetar, mas serve; na fala passamos rápido | Opcional: ver abaixo | Opcional |
| 7 | Referencial: ES e arquitetura | Bom | — | — |
| 8 | Referencial: segurança e tecnologias | Bom | — | — |
| 9 | Metodologia | Bom; falta o ponto mais forte do processo (auditoria e decisões) | Trocar 2 tópicos | Recomendado |
| 10 | Metodologia: testes | Bom; sem os números atuais | Acrescentar 1 tópico | Recomendado |
| 11 | Resultados: funcionalidades | **Desatualizado:** faltam as entregas de novembro | Trocar 2 tópicos por 4 | **Obrigatório** |
| 12 | Resultados: métricas e pendências | **Desatualizado e incorreto:** números de outubro; lista como pendente o que já foi entregue | Substituir o texto | **Obrigatório** |
| 13 | Considerações finais | Bom; "Passos futuros" pode ser mais concreto | Trocar 1 tópico | Opcional |
| 14 | Obrigado | Bom | — | — |

## Textos para colar no Canva

### Slide 2 · Obrigatório
Trocar o 1º tópico:

> ~~O mercado pet é o 3º do mundo em relevância e deve faturar R$ 82 bi até 2026 (ABINPET).~~
>
> **O mercado pet brasileiro é um dos maiores do mundo, com projeção de R$ 82 bi em 2026 (ABINPET, ANO).**

Por quê: "o mercado pet é o 3º do mundo" dá a entender o mercado mundial, e "deve faturar até 2026" soa como previsão vencida em dezembro de 2026.

**Antes de editar:** encontrar o relatório da ABINPET de onde saiu o número e trocar "ANO" pelo ano dele. Conferir também a fonte dos 98% (o documento cita só "ABINPET", p. 16). Se não acharem a fonte até terça, deixem o tópico sem o valor: "O mercado pet brasileiro é um dos maiores do mundo (ABINPET)."

### Slide 3 · Recomendado
No tópico **Parceiros**, trocar "que usam agendamento manual" por "**muitos ainda com agendamento manual**".

Por quê: o único parceiro entrevistado usa um sistema de agenda (Vetus). A banca pode ter lido isso no documento (p. 20).

### Slide 4 · Recomendado
Acrescentar uma linha ao fim de **Dor dos Tutores**, em negrito:

> **Pesquisa com 27 tutores: 37% desconfiam de profissionais desconhecidos; 55,6% querem agendar online; 51,9% querem avaliações e comparar preços.**

Por quê: hoje nenhum slide mostra resultado da pesquisa, e esses números justificam a demonstração inteira.

### Slide 9 · Recomendado
Em **Abordagem**, trocar o último tópico ("Validação conjunta de documentação e sistema antes de cada entrega.") por:

> **Auditoria antes da Sprint 4: regras ambíguas viraram decisões registradas.**

Em **Levantamento e Design**, trocar o 1º tópico por:

> **Questionário com 27 tutores e conversa com 1 pet shop → 34 RF, 14 RNF e regras de negócio.**

### Slide 10 · Recomendado
Acrescentar um tópico ao fim:

> **Última execução da main (24/11/2026): 561 testes back-end, 310 front-end e 101 E2E aprovados.**

### Slide 11 · Obrigatório
Trocar os dois últimos tópicos:

> ~~Serviços de hotel e Pet Sitter, política de cobrança (PRESENCIAL ou PRE_PAGO).~~
> ~~Endpoints de agendamento: valor calculado no servidor, conflito de horário e transições de status.~~

por estes quatro:

> - Agendamento de hotel e Pet Sitter: valor calculado no servidor, conflito de horário e agenda do parceiro.
> - Política de cobrança: presencial ou pré-pago, com pagamento antecipado e estorno simulados.
> - Avaliações só de compras e atendimentos concluídos.
> - Painéis com indicadores calculados a partir do banco.

Se o slide ficar cheio demais, juntar "Onboarding de Pet Sitter com avaliação administrativa" ao tópico de Moderação: "Moderação: aprovação, recusa com motivo, correção, reenvio e avaliação de Pet Sitters."

### Slide 12 · Obrigatório
Substituir **Métricas e evidências** por:

> - CI da main (24/11/2026, commit b81730a): 561 testes back-end, 310 front-end e 101 E2E aprovados.
> - 18 tabelas no banco, com migrations versionadas.
> - Matriz de rastreabilidade entre requisitos e casos de teste.
> - Aplicação publicada: petplus.vercel.app.

Substituir **Ainda pendente** por:

> - Validação do Mercado Pago Sandbox no ambiente publicado.
> - Cobrança real, repasse aos parceiros e controle de vagas dos hotéis.
> - Renovação de sessão (refresh token) e validação com usuários reais.

Por quê: pagamento antecipado, estorno, avaliações, indicadores, CNPJ e política de senha **já foram entregues** (documento v7.2, p. 11–12; registros E-09 e E-10). Os números de outubro (119 testes, 5 checks, 16 tabelas) foram superados.

### Slide 6 · Opcional
A tabela é pequena para projetar, mas na fala passamos por ela em 25 segundos, então não é obrigatório mexer. Se houver tempo, aumentar um pouco a fonte da tabela inteira.

### Slide 13 · Opcional
Trocar o texto de **Passos Futuros** por:

> **Passos Futuros:** validar as jornadas com usuários reais, concluir o Mercado Pago no ambiente publicado, controlar vagas dos hotéis e implementar promoções.

## Divergências que a banca pode notar

Não exigem mudança nos slides; as respostas estão em [06-perguntas-da-banca.md](06-perguntas-da-banca.md).

| Tema | Slides (depois dos ajustes) | Documento v7.2 | Resposta |
|---|---|---|---|
| Número de testes | 561 + 310 + 101 (24/11) | 119 (14/10, p. 77) | P05 |
| CNPJ | entregue | p. 12 diz entregue; p. 79–80 ainda diz só 14 dígitos | P06 |
| Pet shop "com agendamento manual" | ajustado no slide 3 | pesquisa: usa o Vetus (p. 20) | P02 |
| Sprints todas "Concluída" | slide 6 | p. 10: fim de sprint não prova todos os critérios | P19 |
