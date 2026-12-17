import { lazy, Suspense, type ReactNode } from "react";
import { createBrowserRouter, Navigate, useLocation, type RouteObject } from "react-router";

// /search?q=… → /shopping?q=… (mantém links antigos funcionando).
function SearchRedirect() {
  const { search } = useLocation();
  return <Navigate to={`/shopping${search}`} replace />;
}

// Shell e guardas ficam EAGER (necessários já no primeiro paint).
import { Layout } from "../components/layout/Layout";
import { DashboardLayout } from "../components/layout/DashboardLayout";
import { ProtectedRoute } from "../components/auth/ProtectedRoute";
import { NotFound } from "../pages/NotFound";
import { RouteErrorBoundary } from "../components/RouteErrorBoundary";
import { HamsterLoader } from "../components/ui/HamsterLoader";
import { DASHBOARD_ROLES, DASHBOARD_ACCESS } from "../lib/routeAccess";

// Páginas em code splitting (React.lazy) — cada rota vira um chunk sob demanda,
// tirando ~40 páginas do bundle inicial (antes um único chunk de ~2,1 MB).
const LandingPage = lazy(() =>
  import("../pages/LandingPage").then((m) => ({ default: m.LandingPage }))
);
const StyleGuide = lazy(() =>
  import("../pages/StyleGuide").then((m) => ({ default: m.StyleGuide }))
);
const HotelsPage = lazy(() =>
  import("../pages/HotelsPage").then((m) => ({ default: m.HotelsPage }))
);
const HotelDetailsPage = lazy(() =>
  import("../pages/HotelDetailsPage").then((m) => ({ default: m.HotelDetailsPage }))
);
const BookingPage = lazy(() => import("../pages/BookingPage").then(m => ({ default: m.BookingPage })));
const WalkersPage = lazy(() =>
  import("../pages/WalkersPage").then((m) => ({ default: m.WalkersPage }))
);
const WalkerDetailsPage = lazy(() =>
  import("../pages/WalkerDetailsPage").then((m) => ({ default: m.WalkerDetailsPage }))
);
const StorePage = lazy(() => import("../pages/StorePage").then((m) => ({ default: m.StorePage })));
// Índice do dashboard: despacha por perfil (admin vê o painel da plataforma).
const DashboardHome = lazy(() =>
  import("../pages/dashboard/DashboardHome").then((m) => ({ default: m.DashboardHome }))
);
const Schedule = lazy(() =>
  import("../pages/dashboard/Schedule").then((m) => ({ default: m.Schedule }))
);
const Customers = lazy(() =>
  import("../pages/dashboard/Customers").then((m) => ({ default: m.Customers }))
);
const Products = lazy(() =>
  import("../pages/dashboard/Products").then((m) => ({ default: m.Products }))
);
const Settings = lazy(() =>
  import("../pages/dashboard/Settings").then((m) => ({ default: m.Settings }))
);
const Approvals = lazy(() =>
  import("../pages/dashboard/admin/Approvals").then((m) => ({ default: m.Approvals }))
);
const Users = lazy(() =>
  import("../pages/dashboard/admin/Users").then((m) => ({ default: m.Users }))
);
const LoginPage = lazy(() =>
  import("../pages/auth/LoginPage").then((m) => ({ default: m.LoginPage }))
);
const RegisterPage = lazy(() =>
  import("../pages/auth/RegisterPage").then((m) => ({ default: m.RegisterPage }))
);
const ForgotPasswordPage = lazy(() =>
  import("../pages/auth/ForgotPasswordPage").then((m) => ({ default: m.ForgotPasswordPage }))
);
const ResetPasswordPage = lazy(() =>
  import("../pages/auth/ResetPasswordPage").then((m) => ({ default: m.ResetPasswordPage }))
);
const AboutPage = lazy(() => import("../pages/AboutPage").then((m) => ({ default: m.AboutPage })));
const ShoppingPage = lazy(() =>
  import("../pages/ShoppingPage").then((m) => ({ default: m.ShoppingPage }))
);
const ProductDetailPage = lazy(() =>
  import("../pages/ProductDetailPage").then((m) => ({ default: m.ProductDetailPage }))
);
const TermsPage = lazy(() => import("../pages/TermsPage").then((m) => ({ default: m.TermsPage })));
const PrivacyPage = lazy(() =>
  import("../pages/PrivacyPage").then((m) => ({ default: m.PrivacyPage }))
);
const ContactPage = lazy(() =>
  import("../pages/ContactPage").then((m) => ({ default: m.ContactPage }))
);
const CartPage = lazy(() => import("../pages/CartPage").then((m) => ({ default: m.CartPage })));
const CheckoutPage = lazy(() =>
  import("../pages/CheckoutPage").then((m) => ({ default: m.CheckoutPage }))
);
const CheckoutSuccessPage = lazy(() =>
  import("../pages/CheckoutSuccessPage").then((m) => ({ default: m.CheckoutSuccessPage }))
);
const Account = lazy(() =>
  import("../pages/dashboard/Account").then((m) => ({ default: m.Account }))
);
const PublicProfile = lazy(() =>
  import("../pages/dashboard/PublicProfile").then((m) => ({ default: m.PublicProfile }))
);
const Finance = lazy(() => import("@/pages/dashboard/Finance"));
const Orders = lazy(() => import("@/pages/dashboard/Orders"));
const PetSitterOnboarding = lazy(() =>
  import("../pages/onboarding/PetSitterOnboarding").then((m) => ({
    default: m.PetSitterOnboarding,
  }))
);
const SitterEvaluations = lazy(() =>
  import("@/pages/dashboard/SitterEvaluations").then((m) => ({ default: m.SitterEvaluations }))
);
const TutorProfile = lazy(() =>
  import("../pages/tutor/TutorProfile").then((m) => ({ default: m.TutorProfile }))
);
const TutorPets = lazy(() =>
  import("../pages/tutor/TutorPets").then((m) => ({ default: m.TutorPets }))
);
const TutorAppointments = lazy(() =>
  import("../pages/tutor/TutorAppointments").then((m) => ({ default: m.TutorAppointments }))
);
const TutorAppointmentDetails = lazy(() =>
  import("../pages/tutor/TutorAppointmentDetails").then((m) => ({
    default: m.TutorAppointmentDetails,
  }))
);
const TutorFavorites = lazy(() =>
  import("../pages/tutor/TutorFavorites").then((m) => ({ default: m.TutorFavorites }))
);
const TutorOrders = lazy(() =>
  import("../pages/tutor/TutorOrders").then((m) => ({ default: m.TutorOrders }))
);
const TutorOrderDetails = lazy(() =>
  import("../pages/tutor/TutorOrderDetails").then((m) => ({ default: m.TutorOrderDetails }))
);
const CheckoutPaymentPage = lazy(() =>
  import('../pages/CheckoutPaymentPage').then((m) => ({ default: m.CheckoutPaymentPage }))
);
const PartnersPage = lazy(() =>
  import("../pages/PartnersPage").then((m) => ({ default: m.PartnersPage }))
);
const Services = lazy(() =>
  import("../pages/dashboard/Services").then((m) => ({ default: m.Services }))
);
const CorrecaoCadastro = lazy(() => import("../pages/parceiro/CorrecaoCadastro"));

// Fallback exibido enquanto o chunk da rota carrega.
function RouteFallback() {
  return <HamsterLoader />;
}

// Envolve rotas SEM layout (que teria o Suspense no <Outlet/>) numa fronteira própria.
const withSuspense = (node: ReactNode) => <Suspense fallback={<RouteFallback />}>{node}</Suspense>;

// Perfis do painel, espelhando os itens do Sidebar: 1 Admin, 2 Lojista, 3 Hotel, 4 Pet Sitter.
const dashboardOnly = (roles: readonly number[], node: ReactNode) => (
  <ProtectedRoute allowedRoles={roles} deniedView="inline">
    {node}
  </ProtectedRoute>
);

export const rootRoutes: RouteObject[] = [
  {
    path: "/login",
    element: withSuspense(<LoginPage />),
  },
  {
    path: "/register",
    element: withSuspense(<RegisterPage />),
  },
  {
    path: "/recuperar-senha",
    element: withSuspense(<ForgotPasswordPage />),
  },
  {
    path: "/redefinir-senha",
    element: withSuspense(<ResetPasswordPage />),
  },
  {
    path: "/",
    Component: Layout,
    children: [
      {
        index: true,
        Component: LandingPage,
      },
      {
        path: "style-guide",
        Component: StyleGuide,
      },
      {
        path: "hotels",
        children: [
          {
            index: true,
            Component: HotelsPage,
          },
          {
            path: ":id",
            Component: HotelDetailsPage,
          },
        ],
      },
      {
        path: "walkers",
        children: [
          {
            index: true,
            Component: WalkersPage,
          },
          {
            path: ":id",
            Component: WalkerDetailsPage,
          },
        ],
      },
      {
        // Rotas antigas que renderizavam a landing (G19): a busca vai ao
        // Shopping preservando o termo; agendamentos à área do Tutor.
        path: "search",
        Component: SearchRedirect,
      },
      {
        path: "products",
        Component: ShoppingPage,
      },
      {
        path: "shopping",
        children: [
          {
            index: true,
            Component: ShoppingPage,
          },
          {
            path: ":id",
            Component: ProductDetailPage,
          },
        ],
      },
      {
        path: "store/:id",
        Component: StorePage,
      },
      {
        path: "cart",
        Component: CartPage,
      },
      {
        path: "checkout",
        children: [
          {
            index: true,
            element: (
              <ProtectedRoute
                allowedRoles={[5]}
                unauthenticatedReturnTo="/cart"
                unauthenticatedIntent="checkout"
              >
                <CheckoutPage />
              </ProtectedRoute>
            ),
          },
          {
            path: "success",
            element: (
              <ProtectedRoute allowedRoles={[5]}>
                <CheckoutSuccessPage />
              </ProtectedRoute>
            ),
          },
          {
            path: "payment",
            element: <ProtectedRoute allowedRoles={[5]}><CheckoutPaymentPage /></ProtectedRoute>,
          },
        ],
      },
      {
        path: "appointments",
        element: <Navigate to="/tutor/agendamentos" replace />,
      },
      {
        path: "about",
        Component: AboutPage,
      },
      {
        path: "partners",
        Component: PartnersPage,
      },
      {
        path: "terms",
        Component: TermsPage,
      },
      {
        path: "privacy",
        Component: PrivacyPage,
      },
      {
        path: "contact",
        Component: ContactPage,
      },
      {
        path: "tutor/perfil",
        element: (
          <ProtectedRoute allowedRoles={[5]}>
            <TutorProfile />
          </ProtectedRoute>
        ),
      },
      {
        path: "tutor/pets",
        element: (
          <ProtectedRoute allowedRoles={[5]}>
            <TutorPets />
          </ProtectedRoute>
        ),
      },
      {
        path: "tutor/agendamentos",
        element: (
          <ProtectedRoute allowedRoles={[5]}>
            <TutorAppointments />
          </ProtectedRoute>
        ),
      },
      {
        path: "tutor/agendamentos/:appointmentId",
        element: (
          <ProtectedRoute allowedRoles={[5]}>
            <TutorAppointmentDetails />
          </ProtectedRoute>
        ),
      },
      {
        path: "tutor/agendar/:providerId",
        element: <ProtectedRoute allowedRoles={[5]}><BookingPage /></ProtectedRoute>,
      },
      {
        path: "tutor/pedidos",
        element: (
          <ProtectedRoute allowedRoles={[5]}>
            <TutorOrders />
          </ProtectedRoute>
        ),
      },
      {
        path: "tutor/pedidos/:orderId",
        element: (
          <ProtectedRoute allowedRoles={[5]}>
            <TutorOrderDetails />
          </ProtectedRoute>
        ),
      },
      {
        path: "tutor/favoritos",
        element: (
          <ProtectedRoute allowedRoles={[5]}>
            <TutorFavorites />
          </ProtectedRoute>
        ),
      },
      {
        // URL fixada no backend: o e-mail de recusa aponta para
        // `${FRONTEND_URL}/parceiro/corrigir-cadastro` (ProviderController).
        // Mudar aqui exige mudar lá. O link não autentica — a proteção é o login,
        // e `allowRejectedProvider` deixa passar justamente quem foi recusado.
        path: "parceiro/corrigir-cadastro",
        element: (
          <ProtectedRoute allowedRoles={[2, 3, 4]} allowRejectedProvider>
            <CorrecaoCadastro />
          </ProtectedRoute>
        ),
      },
    ],
  },
  {
    path: "/onboarding/sitter",
    element: withSuspense(
      <ProtectedRoute allowedRoles={[4]}>
        <PetSitterOnboarding />
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard",
    element: (
      // Painel é de Admin e parceiros; o Tutor tem sua área própria.
      <ProtectedRoute allowedRoles={DASHBOARD_ROLES.ANY} deniedRedirectTo="/tutor/perfil">
        <DashboardLayout />
      </ProtectedRoute>
    ),
    // Cada rota declara os perfis do item correspondente no Sidebar. Perfil
    // fora da lista vê AccessDenied dentro do painel (a API continua sendo a
    // barreira dos dados; isto evita mostrar a tela de outro perfil).
    children: [
      {
        index: true,
        element: dashboardOnly(DASHBOARD_ACCESS["/dashboard"], <DashboardHome />),
      },
      {
        path: "schedule",
        element: dashboardOnly(DASHBOARD_ACCESS["/dashboard/schedule"], <Schedule />),
      },
      {
        path: "perfil",
        element: dashboardOnly(DASHBOARD_ACCESS["/dashboard/perfil"], <PublicProfile />),
      },
      {
        path: "conta",
        element: dashboardOnly(DASHBOARD_ACCESS["/dashboard/conta"], <Account />),
      },
      {
        path: "financeiro",
        element: dashboardOnly(DASHBOARD_ACCESS["/dashboard/financeiro"], <Finance />),
      },
      {
        path: "orders",
        element: dashboardOnly(DASHBOARD_ACCESS["/dashboard/orders"], <Orders />),
      },
      {
        // Tela demonstrativa (dados fictícios, fora do menu); restrita a parceiros.
        path: "customers",
        element: dashboardOnly(DASHBOARD_ACCESS["/dashboard/customers"], <Customers />),
      },
      {
        path: "products",
        element: dashboardOnly(DASHBOARD_ACCESS["/dashboard/products"], <Products />),
      },
      {
        // Gestão de serviços do parceiro (SRV-F1). Hotel e sitter; o backend
        // ainda barra quem não for aprovado.
        path: "servicos",
        element: dashboardOnly(DASHBOARD_ACCESS["/dashboard/servicos"], <Services />),
      },
      {
        path: "settings",
        element: dashboardOnly(DASHBOARD_ACCESS["/dashboard/settings"], <Settings />),
      },
      {
        path: "aprovacoes",
        element: dashboardOnly(DASHBOARD_ACCESS["/dashboard/aprovacoes"], <Approvals />),
      },
      {
        path: "usuarios",
        element: dashboardOnly(DASHBOARD_ACCESS["/dashboard/usuarios"], <Users />),
      },
      {
        path: "avaliacoes-sitters",
        element: dashboardOnly(DASHBOARD_ACCESS["/dashboard/avaliacoes-sitters"], <SitterEvaluations />),
      },
    ],
  },
  {
    path: "*",
    Component: NotFound,
  },
];

// Toda rota raiz ganha a mesma fronteira de erro: sem `errorElement` o React
// Router mostra a tela padrão dele e o erro nunca chega ao Sentry.
export const router = createBrowserRouter(
  rootRoutes.map((route) => ({ errorElement: <RouteErrorBoundary />, ...route }))
);
