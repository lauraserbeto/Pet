# 04. Segurança e Testes

## Autenticação

- O login gera um token JWT assinado com `JWT_SECRET`, com validade de **1 dia**.
- O token identifica o usuário. A cada requisição, o `authMiddleware` consulta no banco se a conta está ativa e qual é o perfil atual. Desativar uma conta vale na requisição seguinte.
- Token ausente, inválido ou expirado retorna 401.

## Autorização

- O perfil é conferido pelos middlewares de administrador, parceiro, tutor e parceiro aprovado, ou pelo use case da operação.
- Cada pessoa acessa somente os próprios registros. O dono é conferido no servidor.
- O cadastro público não cria administradores.
- Parceiros sem aprovação não vendem nem atendem. O pet sitter também precisa da candidatura aprovada.

Os perfis estão em [Perfis de usuário](../funcional/02-perfis-de-usuario.md), e as rotas, em [Endpoints](03-api-endpoints.md).

## Senhas

- As senhas são guardadas como hash `bcryptjs` de **custo 12**. O texto original não é armazenado.
- A regra é única: mínimo de 8 caracteres, uma letra maiúscula e um número.
- O link de recuperação vale 1 hora e funciona uma única vez. O banco guarda só o hash SHA-256 dele.
- A troca ou a recuperação da senha cancela os links pendentes.

## Proteção da API

- **Segredos:** ficam em variáveis de ambiente. Arquivos `.env` não são versionados. A API não inicia sem as obrigatórias.
- **CORS:** define de quais sites o navegador pode ler as respostas. Complementa a autenticação, mas não a substitui.
- **Cabeçalhos:** configurados com Helmet.
- **Limites:** quantidade de requisições e tamanho do corpo por rota. Os valores estão em [Arquitetura](01-arquitetura.md#limites).
- **Entradas:** validadas com Zod. Imagens têm formato e tamanho conferidos.
- **Banco:** as consultas passam pelo Prisma, que separa os valores do comando SQL.
- **Logs:** registram identificador, método e status da requisição, com filtros para dados como senhas e tokens.

## Dados pessoais

- Páginas públicas não mostram documento, e-mail nem senha.
- Telefone e endereço de lojas e hotéis são públicos. Os do pet sitter só são informados ao tutor depois da confirmação do atendimento.
- O autor de uma avaliação aparece com o primeiro nome e a inicial do sobrenome.
- O cadastro guarda a data e a versão dos termos aceitos.
- A exclusão da conta e a cópia dos dados ainda dependem de pedido à equipe.

## Documentos

CPF e CNPJ têm o formato e os dígitos verificadores conferidos. O sistema não consulta órgãos oficiais. A conferência não comprova a situação cadastral e não substitui a análise da administração.

## Pagamentos

- O pagamento é simulado ou feito no ambiente de teste do Mercado Pago. Nenhum valor real é cobrado.
- A notificação do Mercado Pago tem a assinatura conferida. A API consulta o pagamento no provedor e confere pedido, vendedor de teste, valor e moeda.
- A mesma notificação repetida tem um único efeito.

## Testes

| Tipo | Ferramenta | Arquivos | Testes aprovados | Cobertura de linhas |
|---|---|---|---|---|
| API, com e sem banco | node:test e Supertest | 67 | 594 | 91,64% |
| Componentes e serviços do site | Vitest | 55 | 335 | 61,23% |
| Jornadas no navegador | Playwright | 23 | 101 | Não medida |
| **Total** | | **145** | **1.030** | |

Resultado do GitHub Actions em 18/12/2026, commit `45ccee4`. A cobertura foi medida em execução local da mesma versão.

- Os testes com banco usam um PostgreSQL separado, cujo nome precisa conter `test`.
- O envio de e-mails e o Mercado Pago são substituídos por simulações.
- A acessibilidade é analisada automaticamente nas páginas públicas, na compra, na área do tutor e no painel. Nem todas as telas são cobertas.
- Não houve teste de usabilidade da versão atual com usuários.

### Integração contínua

O GitHub Actions roda a cada pull request para a `main` e a cada atualização dela ([ci.yml](../../.github/workflows/ci.yml)):

1. **API:** análise do código, auditoria de dependências, migrations em um banco novo, testes e build da imagem.
2. **Site:** análise do código, auditoria de dependências, verificação de tipos, testes e build.
3. **Navegador:** jornadas completas com API e banco de teste.

A auditoria interrompe a execução quando encontra falha alta ou crítica. Os comandos para rodar os testes estão no [README](../../README.md#testes).
