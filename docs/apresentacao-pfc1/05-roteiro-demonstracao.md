# Roteiro da demonstração (5:05)

[← Guia](00-guia-de-preparacao.md) · [Roteiro completo](03-roteiro-completo-de-falas.md) · [Checklist](08-checklist-e-contingencia.md)

## Decisões

- **Uma jornada contínua, não um tour de telas.** A mesma tutora compra, contrata, acompanha e avalia, e vemos o lado do lojista e do hotel. Isso responde aos números da pesquisa (slide 4).
- **Integrante D opera, os outros narram.** Ninguém troca de computador. Quem narra espera o clique terminar antes de explicar o resultado.
- **Tudo que é cadastro, digitação longa e espera fica pronto antes.** Na frente da banca só acontecem as ações que provam a regra de negócio.
- **Nada que dependa de serviço externo instável:** Mercado Pago Sandbox e envio de e-mail ficam fora da demonstração.

## Ambiente

**Produção** (`petplus.vercel.app` + API na Railway). Conferido em 14/12: o site responde, a API respondeu em 0,7 s e a versão publicada já inclui a última entrega (a política CSP da E-35 está no cabeçalho). Isso também prova que o sistema está no ar, não só na máquina de alguém.

**Limite desta validação:** eu (Claude) só conferi as páginas públicas. **Não entrei com nenhuma conta nem criei dados**, porque isso exigiria credenciais e alteraria o banco de produção. Os fluxos logados abaixo foram montados a partir do código (`CreateAppointmentUseCase`, `appointmentStatus.js`, `CreateReviewUseCase`, `CreateOrderUseCase`) e precisam ser **executados pelo grupo no ensaio de terça**.

Hoje a produção tem 2 produtos, 1 hotel (PetPuppy) e nenhuma avaliação. **É preciso preparar dados.**

## Sessões abertas (o token fica no `localStorage`)

Como o login é guardado por navegador e por site, três contas ao mesmo tempo precisam de **três perfis de navegador separados** (ou navegadores diferentes). Não usar aba anônima: ela some se fechada por engano.

| Janela | Perfil do navegador | Conta | Página inicial |
|---|---|---|---|
| 1 | "Demo Tutora" | Ana (tutora) | `/shopping` |
| 2 | "Demo Lojista" | Loja A (lojista) | painel → Pedidos |
| 3 | "Demo Hotel" | Hotel da demo | painel → Agenda |
| 5 (só se sobrar tempo) | "Demo Admin" | administrador | moderação |

Alternar com **Alt+Tab** entre janelas já posicionadas, em tela cheia, com **zoom de 110% a 125%** para leitura projetada.

**Atenção:** o token expira em **1 dia**. Fazer o login das janelas na **quinta de manhã**, não na quarta.

## Dados que precisam existir

Usar só nomes e dados fictícios. **Nenhum CPF/CNPJ, e-mail ou telefone real de integrante na tela.**

| Dado | Detalhe | Quando criar |
|---|---|---|
| Tutora Ana | Pets **Thor** e **Mel** (cães) e endereço principal cadastrados; carrinho **vazio** | até quarta |
| Loja A e Loja B | Dois lojistas **aprovados**, cada um com 1 produto ativo e estoque ≥ 5, com foto | até quarta |
| Hotel da demo | Hotel **aprovado**, política **PRESENCIAL**, serviço com preço por diária e foto. Pode ser o PetPuppy, se o grupo controla essa conta | até quarta |
| **Reserva iniciada** | Ana agenda **a Mel** no hotel da demo um período que **começa na quinta antes do horário da apresentação** (ex.: 08:00) e termina depois. Hotel **confirma** na quarta | **quarta à noite** |
| Avaliações prévias (opcional) | 1 ou 2 avaliações antigas no hotel, para o perfil não começar vazio. Só são possíveis com atendimentos concluídos: se não der tempo, a primeira avaliação da demo já mostra a regra | opcional |

**Por que a reserva iniciada é obrigatória:** pela regra da DEC-A, o parceiro só pode **concluir** um atendimento **depois do horário de início** (`afterStart` em `appointmentStatus.js`), e a avaliação só é liberada para agendamento **CONCLUÍDO** (`CreateReviewUseCase`). Uma reserva criada ao vivo começa no futuro e não pode ser concluída na hora.

**Datas do agendamento ao vivo (D2):** escolher um período futuro que **não se sobreponha** a outro agendamento ativo do Thor, senão a API recusa por conflito (409). Anotem as datas no papel do Integrante D.

## Fluxos essenciais

### D1 — Compra (1:30) · Integrante A narra
- **Objetivo:** pedido real, um por lojista, em transação.
- **Perfil:** tutora (janela 1) e lojista (janela 2).
- **Ações:** Shopping → produto da Loja A → Adicionar → produto da Loja B → Adicionar → Carrinho → Finalizar → conferir endereço e pagamento simulado → Confirmar → tela de confirmação (dois pedidos) → janela 2 → Pedidos → abrir o novo pedido → mudar status para "Preparando".
- **Resultado esperado:** dois pedidos criados, carrinho vazio, estoque reduzido; lojista vê o pedido com endereço.
- **Riscos:** produto sem estoque; lista do lojista sem atualizar.
- **Alternativa:** recarregar a página do lojista (F5). Se o checkout falhar, o Integrante A diz "a confirmação depende da API; vou mostrar o histórico" e Integrante D abre **Meus pedidos** de um pedido feito no ensaio.

### D2 — Agendamento (1:15) · Integrante B narra
- **Objetivo:** contratação com preço calculado no servidor e estado inicial correto.
- **Perfil:** tutora (janela 1).
- **Ações:** Hotéis → hotel da demo → serviço → pet Thor → datas anotadas → Confirmar → Meus agendamentos.
- **Resultado esperado:** agendamento **PENDENTE**, total = diária × dias.
- **Riscos:** conflito com outro agendamento do Thor (409); data no passado.
- **Alternativa:** se der conflito, **transformar em ponto positivo:** o Integrante B diz "e aqui o sistema impediu o mesmo pet em dois lugares ao mesmo tempo", e Integrante D troca as datas pelas datas reserva anotadas.

### D3 — Agenda do hotel (1:00) · Integrante C narra
- **Objetivo:** parceiro gerencia o atendimento; regra de conclusão só após o início.
- **Perfil:** hotel (janela 3).
- **Ações:** Agenda → agendamento do Thor (pendente) → Confirmar → reserva da Mel (confirmada, já iniciada) → Concluir.
- **Resultado esperado:** Thor fica CONFIRMADO; Mel fica CONCLUÍDO.
- **Riscos:** horário de início da reserva da Mel ainda no futuro (apresentação adiantada).
- **Alternativa:** marcar o início da reserva para **pelo menos 1 hora antes** do horário previsto da apresentação.

### D4 — Avaliação (1:00) · Integrante D narra
- **Objetivo:** confiança: só avalia quem foi atendido, uma vez.
- **Perfil:** tutora Ana (janela 1).
- **Ações:** Meus agendamentos → atendimento concluído → Avaliar → nota 5 + comentário curto (copiar de um bloco de notas, não digitar) → Enviar → janela 1 → Hotéis → hotel da demo.
- **Resultado esperado:** média e quantidade de avaliações atualizadas no perfil público.
- **Riscos:** cache da página pública mostrando o valor antigo.
- **Alternativa:** F5 na página do hotel.

> A reserva iniciada é da **Mel**, e não do Thor, porque o mesmo pet não pode ter dois agendamentos ativos no mesmo período: o agendamento ao vivo do Thor seria recusado por conflito.

## Fluxos complementares (se sobrar tempo ou na arguição)

| Fluxo | Valor | Tempo |
|---|---|---|
| Conflito de horário (mesmo pet, mesmo período) | Regra de negócio e transação com lock | 0:30 |
| Painel do parceiro com indicadores | Dados reais em vez dos mocks antigos | 0:30 |
| Moderação pelo admin (aprovar/recusar com motivo) | Perfil administrador, regra de vitrine | 0:45 |
| Swagger em `/api-docs` | Documentação da API | 0:20 |

## Dispensáveis

Cadastro completo, recuperação de senha, favoritos, edição de perfil, **Mercado Pago Sandbox** (depende de serviço externo e não está validado), envio real de e-mail, tela de Configurações do admin (só informativa por decisão de 23/11).

<a id="cortes-ao-vivo"></a>
## Cortes ao vivo

| Situação | Decisão do Integrante D |
|---|---|
| Às 08:30 ainda na compra | Pular a aba do lojista (C3) |
| Às 10:00 ainda no agendamento | Pular a confirmação do Thor (C4); ir direto à reserva da Mel |
| Às 11:00 sem chegar na avaliação | Mostrar só o perfil público com a nota (se já houver avaliação prévia) e voltar aos slides |
| Qualquer erro que não se resolve em 15 s | Dizer "vou mostrar pelo registro do ensaio" e abrir os prints (ver checklist) |

## Recursos de contingência

1. **Prints** de cada passo de D1–D4 feitos no ensaio de quarta, numa pasta local, em ordem, com zoom já aplicado.
2. **Vídeo** de 3 minutos sem áudio da jornada inteira (gravado no ensaio de quarta, com a ferramenta de gravação do Windows: Win+Alt+R na Xbox Game Bar, ou a Ferramenta de Captura). Narrado ao vivo pelas mesmas pessoas, com as mesmas falas.
3. **Computador reserva** com os mesmos 3 perfis de navegador logados e os prints/vídeo copiados.
4. **Roteador do celular** (hotspot) testado no computador principal e no reserva.
