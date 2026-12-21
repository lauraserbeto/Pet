# 01. Arquitetura do Site

O site do Pet+ é uma aplicação web em React 18, TypeScript e Vite, hospedada na Vercel. Ele conversa com a API por HTTP e não acessa o banco de dados.

## Tecnologias

| Uso | Tecnologia |
|---|---|
| Interface | React 18, Tailwind CSS 4, Radix UI e ícones Lucide |
| Rotas | React Router 7, com carregamento das páginas sob demanda |
| Dados do servidor | TanStack Query |
| Formulários | React Hook Form e Zod nos principais formulários |
| Avisos na tela | Sonner |
| Gráficos | Recharts |
| Animações | Motion |
| Testes | Vitest e Playwright |

## Pastas (`frontend/src/`)

| Pasta | O que tem |
|---|---|
| `app/` | `App.tsx`, com os contextos, e `routes.tsx`, com todas as rotas |
| `components/ui/` | Componentes básicos, como botão, campo, tabela e `HamsterLoader` |
| `components/layout/` | Menu, rodapé, barra lateral e estrutura do painel |
| `components/auth/` | `ProtectedRoute`, que controla o acesso às páginas |
| `components/cart/` | Carrinho e sincronização após o login |
| `components/dashboard/` | Partes do painel de parceiros e da administração |
| `components/orders/` | Itens, etapas, pagamento, comprovante e cancelamento de pedidos |
| `components/partner/` | Perfil público e reserva |
| `components/reviews/` | Notas e avaliações |
| `components/notices/` | Avisos de pedidos e atendimentos |
| `components/tutor/` | Endereços e pets |
| `components/legal/` e `content/legal/` | Páginas e textos dos Termos e da Política |
| `components/institutional/` | Blocos das páginas institucionais |
| `contexts/` | `AuthContext` e `FavoritesContext` |
| `config/` | Contato e regras de segurança de conteúdo (CSP) |
| `lib/services/` | Comunicação com a API, por domínio |
| `lib/hooks/` | Consultas e ações usadas pelas telas |
| `lib/` | Cliente HTTP, datas, horários, estados e validações |
| `pages/` | Páginas públicas e as pastas `auth/`, `tutor/`, `dashboard/`, `onboarding/` e `parceiro/` |
| `styles/` | Estilos globais e cores |

## Contextos

Em `App.tsx`, a ordem é: erros, dados do servidor, conta, favoritos, carrinho e rotas.

- **`AuthContext`:** conta conectada, entrada e saída. O token e os dados básicos da conta ficam no `localStorage`. Os dados são atualizados com o servidor ao abrir o site.
- **`FavoritesContext`:** favoritos do tutor. A tela muda na hora e volta atrás se a API recusar.
- **`CartContext`:** sem entrar na conta, o carrinho fica no navegador. Para o tutor conectado, fica no servidor. Os itens escolhidos antes são juntados após o login.

## Acesso às páginas

`ProtectedRoute` confere se a pessoa entrou, qual é o perfil e a situação do cadastro:

- quem não entrou vai para o login e depois volta à página que queria;
- o lojista ou hotel recusado vai para a correção do cadastro;
- o pet sitter não aprovado vai para a candidatura.

A API confere as mesmas permissões. A proteção da tela não substitui a do servidor.

## Serviços (`lib/services/`)

| Serviço | Assunto |
|---|---|
| `authService` | Cadastro e recuperação de senha |
| `userService` | Conta, foto, senha, candidatura e usuários |
| `addressService` | Endereços |
| `petService` | Pets |
| `favoriteService` | Favoritos |
| `productService` | Catálogo e produtos do lojista |
| `cartService` | Carrinho |
| `orderService` | Pedidos do tutor e da loja |
| `paymentService` | Pagamento e comprovante de pedidos |
| `providerService` | Parceiros, perfil, reenvio e indicadores |
| `serviceService` | Serviços de hotéis e pet sitters |
| `appointmentService` | Atendimentos e pagamento antecipado |
| `reviewService` | Avaliações |
| `adminService` | Parceiros e indicadores da plataforma |
| `noticesSeenService` | Avisos já vistos |

A maior parte usa o `lib/httpClient.ts`, que envia o token, padroniza os erros e encerra a sessão quando a API responde 401. `authService`, parte do `productService` e algumas telas ainda usam `fetch` diretamente.

## Hooks (`lib/hooks/`)

| Hook | O que faz |
|---|---|
| `useProfile`, `useAddresses` e `usePets` | Dados do tutor |
| `useCepLookup` | Preenche o endereço pelo CEP |
| `useCartSync` | Junta o carrinho após o login |
| `useAppointments` | Atendimentos do tutor, atualizados a cada 15 segundos |
| `usePartnerAppointments` | Agenda do parceiro |
| `useServices` | Serviços do parceiro |
| `useCompleteness` | O que falta no perfil público |
| `useProviderMetrics` e `useAdminMetrics` | Indicadores |
| `useNotices` | Avisos de pedidos e atendimentos |
| `useLegalPolicy` | Versão vigente dos termos |
| `usePagedList` | Paginação de listas na tela |

As consultas ficam em cache por 30 segundos. Erros 4xx não são repetidos, e os demais têm até duas novas tentativas.

## Padrões

1. Telas usam hooks e serviços para acessar a API.
2. Erros da API viram mensagens em português, sem detalhes técnicos.
3. `HamsterLoader` aparece no carregamento de páginas e seções. Botões usam o ícone de carregamento.
4. A segurança de conteúdo (CSP) fica em `vercel.json` e é conferida por teste.

As cores, fontes e componentes estão no [Design system](../design-system.md).
