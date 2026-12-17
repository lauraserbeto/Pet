# Checklist e plano de contingência

[← Guia](00-guia-de-preparacao.md) · [Demonstração](05-roteiro-demonstracao.md) · [Ensaios](09-plano-de-ensaios.md)

## Preparação acadêmica

- [ ] Ajustes de texto no Canva feitos conforme a [avaliação dos slides](01-auditoria-dos-slides.md), obrigatórios primeiro · **dono do Canva** · terça
- [ ] Fonte e ano da ABINPET (R$ 82 bi) e dos 98% confirmados, ou números retirados · Integrante A · terça
- [ ] Números dos slides 10 e 12 conferidos de novo no GitHub Actions na quarta · Integrante D
- [ ] Como o questionário foi divulgado (para P01) · Integrante B · terça
- [ ] Confirmar com o orientador se as perguntas entram nos 15 min · qualquer um · terça
- [ ] Cada integrante estudou seu [roteiro individual](04-roteiros-individuais/) e as perguntas em que é dono
- [ ] Cada integrante tem as 3 frases da contribuição individual (P17)
- [ ] Ensaio geral cronometrado ≤ 14:30 duas vezes seguidas (ver [ensaios](09-plano-de-ensaios.md))

## Preparação técnica

**Computador principal (Integrante D)**
- [ ] Slides em **PDF local** e no Canva (abrir os dois); PDF é o plano A se o Canva travar
- [ ] 3 perfis de navegador: Demo Tutora, Demo Lojista, Demo Hotel (+ Demo Admin opcional), logados **na quinta de manhã**
- [ ] Zoom 110–125% nas janelas da demo; favoritos/barra de favoritos ocultos; sem extensões com ícones pessoais
- [ ] Bloco de notas com: datas do agendamento ao vivo (principal e reserva), comentário da avaliação para colar
- [ ] Pasta local com prints D1–D4 e vídeo da jornada
- [ ] Notificações desligadas (Windows: "Não incomodar"), WhatsApp/Discord/e-mail fechados, outras abas fechadas
- [ ] Senhas não salvas visíveis; nenhum gerenciador de senhas abrindo pop-up
- [ ] Carregador na mochila; bateria 100%
- [ ] Adaptador HDMI/USB-C testado

**Computador reserva (Integrante A)**
- [ ] Mesmo PDF, mesmos perfis de navegador logados, mesma pasta de prints e vídeo
- [ ] Testado no projetor da sala, se possível, ou em TV/monitor externo
- [ ] Carregador

**Ambiente**
- [ ] Dados da demo criados (ver [05](05-roteiro-demonstracao.md#dados-que-precisam-existir)) até quarta
- [ ] Reserva iniciada da Mel criada e **confirmada** pelo hotel na quarta à noite, com início na quinta antes da apresentação
- [ ] Jornada D1–D4 executada uma vez **na produção** na quarta, do começo ao fim
- [ ] Nenhum deploy entre quarta à noite e a apresentação (**ninguém faz push na `main`**)
- [ ] Hotspot do celular testado nos dois computadores
- [ ] Resolução: espelhar tela (não estender) para o Integrante D ver o mesmo que a banca

**No dia**
- [ ] Chegar 30 min antes; testar projetor com os dois computadores
- [ ] Abrir a aplicação e fazer um clique em cada janela da demo (acorda a API e confere o login)
- [ ] Cronômetro do Integrante C pronto, celular em modo avião

## Contingência

| Situação | O que fazer | Quem |
|---|---|---|
| Internet da sala falha | Ligar o hotspot (já pareado). Se não voltar em 30 s: prints/vídeo, narração igual | Integrante D decide, o Integrante A liga o hotspot |
| Aplicação fora do ar | Recarregar uma vez. Se continuar: vídeo da jornada, narrado ao vivo. Dizer: "a aplicação está publicada em petplus.vercel.app; vamos seguir pela gravação feita ontem" | Integrante D |
| Login expirado / erro de autenticação | Fazer login de novo na janela (senha da conta de demonstração anotada **no papel do Integrante D**, nunca projetada). Se levar mais de 20 s: prints | Integrante D |
| Computador principal trava | Integrante A assume com o reserva, já ligado e conectado se a sala permitir; o Integrante D continua operando nele | Integrante A |
| Canva não abre | PDF local | Integrante D |
| Funcionalidade dá erro ao vivo | Não depurar na frente da banca. Narrador diz o que deveria acontecer, o Integrante D mostra o print do passo e segue para o próximo fluxo | narrador do trecho + Integrante D |
| Conflito de data no agendamento (409) | Usar como exemplo da regra (ver D2) e trocar pelas datas reserva | Integrante B + Integrante D |
| Atraso | Marcos e cortes C1–C5 do [cronograma](02-estrutura-e-cronograma.md#cortes-se-estivermos-atrasados) | Integrante C sinaliza |
| Integrante esquece a fala | Olhar a ficha (um cartão por pessoa com palavras-chave), dizer a próxima palavra-chave. Se travar, quem fala em seguida puxa com a deixa dele | o próximo da sequência |
| Projetor com resolução ruim | Zoom 125% no navegador; slides em PDF em tela cheia | Integrante D |
| Banca interrompe no meio | Responder em uma frase e dizer "vamos detalhar na demonstração/nas perguntas". Integrante C ajusta os cortes | quem estiver falando |
