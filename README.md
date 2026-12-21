<div align="center">
  <img width="100%" alt="Pet+ Banner" src="https://github.com/user-attachments/assets/42799674-3f05-47d7-ab21-9628e018d885" />

  # 🐾 Pet+

  **Plataforma web que reúne loja de produtos, hospedagem e pet sitters para tutores de animais.**

  [![Site](https://img.shields.io/badge/Site-petplus.vercel.app-000000?style=for-the-badge&logo=vercel)](https://petplus.vercel.app/)
  [![API](https://img.shields.io/badge/API-Swagger-85EA2D?style=for-the-badge&logo=swagger&logoColor=black)](https://api-petplus.up.railway.app/api-docs)
</div>

---

> **Projeto acadêmico.** Trabalho do curso de Engenharia de Software da UniEVANGÉLICA. Não é um serviço comercial: os pagamentos são simulados ou feitos no ambiente de teste do Mercado Pago, e nenhum valor real é cobrado. Parte dos cadastros do site pode ser de demonstração.

## O que está implementado

| Módulo | Situação | O que faz |
|:---|:---|:---|
| Acesso e cadastro | Implementado | Cadastro por perfil, login, recuperação de senha por e-mail, validação de CPF e CNPJ, aceite dos termos com data e versão |
| Moderação | Implementado | Aprovação e recusa com motivo, correção e reenvio do cadastro, candidatura do pet sitter, desativação de contas |
| Área do tutor | Implementado | Pets, endereços, favoritos, foto e dados pessoais |
| Perfil comercial | Implementado | Dados, fotos e horários do parceiro, com aviso do que falta para publicar |
| Loja e carrinho | Implementado | Catálogo, estoque, carrinho antes e depois do login |
| Pedidos | Implementado | Um pedido por loja, baixa de estoque na mesma transação, acompanhamento por tutor e lojista, cancelamento antes do pagamento, comprovante |
| Serviços e agendamentos | Implementado | Serviços de hotéis e pet sitters, preço calculado no servidor, conflito de horário, horário do pet sitter, agenda do parceiro |
| Avaliações | Implementado | Somente de compras e atendimentos concluídos |
| Indicadores | Implementado | Atividade e vendas do parceiro e da plataforma, com pagamentos simulados ou de teste |
| Avisos no site | Implementado | Mudanças de pedidos e agendamentos |
| Pagamento de pedidos | Parcial | Simulado ou Mercado Pago em ambiente de teste. Estorno no Mercado Pago é manual |
| Pagamento de agendamentos | Parcial | Antecipado e estorno integral, ambos simulados |
| Privacidade | Parcial | Termos, política e aceite. Exclusão da conta e cópia dos dados dependem da equipe |

**Ainda não existe:** cobrança real, repasse a parceiros, cálculo de frete, controle de vagas de hotel e confirmação do CNPJ em órgão oficial.

## Perfis de acesso

| Perfil | O que pode fazer |
|:---|:---|
| Administrador | Analisar parceiros e candidaturas, consultar usuários e indicadores, desativar contas de parceiros aprovados |
| Lojista | Gerir os próprios produtos e os pedidos recebidos |
| Hotel | Gerir os próprios serviços, a política de cobrança e a agenda |
| Pet sitter | O mesmo do hotel, depois da candidatura aprovada |
| Tutor | Comprar, agendar, avaliar e gerir os próprios pets |

As regras são conferidas na API a cada requisição, pelo perfil e pelo dono do recurso. Parceiros só operam com o cadastro aprovado.

## Tecnologias

- **Site:** React 18, TypeScript, Vite, Tailwind CSS 4, Radix UI, React Router 7, TanStack Query, React Hook Form e Zod
- **API:** Node.js, Express 5, Prisma, Zod, JWT e bcryptjs
- **Banco:** PostgreSQL
- **Hospedagem:** Vercel (site) e Railway (API e banco)
- **Integrações:** ViaCEP, Resend, Mercado Pago em teste (opcional) e Sentry (opcional)
- **Testes:** node:test e Supertest na API, Vitest no site e Playwright no navegador

## Como executar

Requisitos: [Node.js](https://nodejs.org/) 24 com npm 11, [Git](https://git-scm.com/) e um [PostgreSQL](https://www.postgresql.org/) local.

```bash
git clone https://github.com/lauraserbeto/Pet.git
cd Pet
```

### API

Crie `backend/.env` a partir de `backend/.env.example`.

| Variável | Uso |
|:---|:---|
| `DATABASE_URL` | Conexão com o PostgreSQL |
| `JWT_SECRET` | Texto aleatório com 32 caracteres ou mais |
| `FRONTEND_URL` | Endereço do site, por exemplo `http://localhost:5173` |
| `RESEND_API_KEY` e `EMAIL_FROM` | Envio de e-mails; obrigatórias em produção |
| `MERCADO_PAGO_ENABLED` | `false` usa o pagamento simulado |

```bash
cd backend
npm ci
npx prisma migrate deploy
npx prisma generate
npx prisma db seed
npm start
```

A API abre em `http://localhost:3000` e a documentação em `http://localhost:3000/api-docs`. O `seed` cria só os perfis de acesso.

Para ligar o Mercado Pago em teste, veja [a configuração](docs/Sprints/Sprint-3-Servicos-Agendamento/PGT-1-CONFIGURACAO.md).

### Site

Crie `frontend/.env.local` com `VITE_API_URL="http://localhost:3000/api/v1"`.

```bash
cd frontend
npm ci
npm run dev
```

O site abre em `http://localhost:5173`.

## Testes

| Onde | Comando |
|:---|:---|
| API | `npm test` em `backend` |
| API com cobertura | `npm run test:coverage` em `backend` |
| Site | `npm test` em `frontend` |
| Site com cobertura | `npm run test:coverage` em `frontend` |
| Navegador, com API e banco | `./scripts/e2e-full.sh` na raiz |

Os testes com banco só rodam com `RUN_DB_INTEGRATION_TESTS=true` e um PostgreSQL local cujo nome contenha `test`, porque apagam as tabelas. O GitHub Actions roda tudo a cada pull request para a `main`.

## Documentação

- [Arquitetura da API](docs/backend/01-arquitetura.md)
- [Banco de dados](docs/backend/02-banco-de-dados.md)
- [Endpoints](docs/backend/03-api-endpoints.md)
- [Segurança e testes](docs/backend/04-seguranca-e-testes.md)
- [Arquitetura do site](docs/frontend/01-arquitetura.md)
- [Visão geral](docs/funcional/01-visao-geral.md) e [perfis de usuário](docs/funcional/02-perfis-de-usuario.md)
- [Regras de negócio](docs/funcional/03-regras-de-negocio.md)
- [Requisitos](docs/funcional/04-requisitos.md) e [jornadas](docs/funcional/05-jornadas-de-usuario.md)
- [Design system](docs/design-system.md)
- [Deploy](docs/runbooks/deploy-reprodutivel.md) e [rotação de segredos](docs/runbooks/rotacao-segredos-railway.md)

Os documentos marcados como registro histórico, como os de `docs/Sprints`, podem descrever versões anteriores.

---

<div align="center">
  <img 
    src="https://i.pinimg.com/originals/ef/36/93/ef3693f233cfa46f61290e5e7386b4db.gif" 
    width="100%"
    alt="Cute dog gif"
  />
</div>
