import { Link, NavLink, useNavigate, useLocation } from "react-router"; // Se der erro aqui, mude para "react-router"
import { useState, useRef, useEffect, type FormEvent, type ReactNode } from "react";
import { isApprovedProviderStatus, PROVIDER_STATUS } from "../../lib/constants/providerStatus";
import {
  Menu,
  X,
  PawPrint,
  ShoppingBag,
  Heart,
  Hotel,
  Footprints,
  Info,
  Briefcase,
  LogIn,
  LogOut,
  ChevronRight,
  UserCircle,
  ShoppingCart,
  Loader2,
  Calendar,
  ChevronDown,
  User,
  Search,
  MapPin,
  Pencil,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { toast } from "sonner";
import { Button } from "../ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "../ui/dialog";
import { cn } from "../../lib/utils";
import { useCart } from "../cart/CartContext";
import { ImageWithFallback } from "../../app/components/figma/ImageWithFallback";
import logo from "../../assets/pet+/logo-horizontal.png";

const publicNavItems = [
  { name: "Hotéis", href: "/hotels", icon: Hotel },
  { name: "Pet Sitter", href: "/walkers", icon: Footprints },
  { name: "Shopping", href: "/shopping", icon: ShoppingBag },
  { name: "Sobre Nós", href: "/about", icon: Info },
  { name: "Parceiros", href: "/partners", icon: Briefcase },
];

const primaryNavItems = [
  { name: "Hotéis", href: "/hotels", icon: Hotel },
  { name: "Pet Sitter", href: "/walkers", icon: Footprints },
  { name: "Shopping", href: "/shopping", icon: ShoppingBag },
];

const secondaryNavItems = [
  { name: "Sobre Nós", href: "/about", icon: Info },
  { name: "Parceiros", href: "/partners", icon: Briefcase },
];

const tutorMenuItems = [
  { name: "Meu Perfil", href: "/tutor/perfil", icon: UserCircle },
  { name: "Meus Pets", href: "/tutor/pets", icon: PawPrint },
  { name: "Meus Agendamentos", href: "/tutor/agendamentos", icon: Calendar },
  { name: "Meus Pedidos", href: "/tutor/pedidos", icon: ShoppingBag },
  { name: "Meus Favoritos", href: "/tutor/favoritos", icon: Heart },
];

function CartIconButton({ variant = "desktop" }: { variant?: "desktop" | "mobile" }) {
  const { totalItems } = useCart();
  const label = `Carrinho${totalItems > 0 ? ` com ${totalItems} ${totalItems === 1 ? "item" : "itens"}` : ""}`;
  return (
    <Link
      to="/cart"
      aria-label={label}
      title={label}
      className={cn(
        "relative inline-flex items-center justify-center transition-all",
        variant === "desktop"
          ? "h-10 w-10 rounded-full bg-slate-50 border border-slate-200 hover:bg-white hover:border-[var(--color-primary-200)] hover:shadow-sm text-slate-600 hover:text-slate-900"
          : "h-10 w-10 rounded-full text-slate-500 hover:text-slate-900 hover:bg-slate-100"
      )}
    >
      <ShoppingCart className="h-5 w-5" />
      {totalItems > 0 && (
        <span className="absolute -top-1 -right-1 h-5 min-w-[1.25rem] px-1 rounded-full bg-[var(--color-primary-500)] text-[var(--color-primary-950)] text-[10px] font-bold flex items-center justify-center shadow-md ring-2 ring-white">
          {totalItems > 99 ? "99+" : totalItems}
        </span>
      )}
    </Link>
  );
}

export function Navbar({ notices }: { notices?: ReactNode }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [moreDropdownOpen, setMoreDropdownOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const moreDropdownRef = useRef<HTMLDivElement>(null);
  
  const navigate = useNavigate();
  const location = useLocation();
  const pathname = location.pathname;

  const [sessionUser, setSessionUser] = useState<any>(null);
  const [roleId, setRoleId] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const fallbackTimer = setTimeout(() => {
      setIsLoading(false);
    }, 2000);

    // Sem logs da sessão: o e-mail não deve ir para o console (minimização da SEC-2).
    const checkAuthStatus = () => {
      try {
        const token = localStorage.getItem("petplus_token");
        const userStr = localStorage.getItem("petplus_user");

        if (token && userStr) {
          const user = JSON.parse(userStr);
          setSessionUser(user);
          setRoleId(user.role_id);
        } else {
          setSessionUser(null);
          setRoleId(null);
        }
      } catch {
        setSessionUser(null);
        setRoleId(null);
      } finally {
        clearTimeout(fallbackTimer);
        setIsLoading(false);
      }
    };

    checkAuthStatus();

    // Podemos também ouvir um evento de storage se o login ocorrer em outra aba
    window.addEventListener('storage', checkAuthStatus);

    return () => {
      clearTimeout(fallbackTimer);
      window.removeEventListener('storage', checkAuthStatus);
    };
  }, []);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setUserDropdownOpen(false);
      }
      if (moreDropdownRef.current && !moreDropdownRef.current.contains(e.target as Node)) {
        setMoreDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const closeMobile = () => setMobileMenuOpen(false);

  const submitSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const term = String(new FormData(event.currentTarget).get("q") ?? "").trim();
    setMobileMenuOpen(false);
    navigate(term ? `/shopping?q=${encodeURIComponent(term)}` : "/shopping");
  };

  const handleLogout = async () => {
    setIsLoggingOut(true);
    
    import("../../lib/services/authService").then(({ authService }) => {
      authService.logout();
    });
  };

  const userEmail = sessionUser?.email || "";
  const userName = sessionUser?.full_name || sessionUser?.name || userEmail.split('@')[0] || "Usuário";
  const initials = userName
    .split(" ")
    .map((n: string) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const isTutor = roleId === 5 || (sessionUser && roleId === null);
  // Parceiro (2/3) ainda não aprovado não deve receber o atalho para o dashboard
  // — ele seria barrado pelo ProtectedRoute de qualquer forma.
  const isPendingPartner =
    (roleId === 2 || roleId === 3) && !isApprovedProviderStatus(sessionUser?.provider_status);
  const isDashboardUser = roleId !== null && roleId >= 1 && roleId <= 4 && !isPendingPartner;

  // Parceiro não aprovado usa o mesmo menu de conta do Tutor: sem ele, o
  // cabeçalho ficava sem conta e sem "Sair" (auditoria visual G06).
  const isRejectedPartner =
    isPendingPartner && sessionUser?.provider_status === PROVIDER_STATUS.REJECTED;
  const showAccountMenu = Boolean(isTutor || isPendingPartner);
  const accountMenuItems = isTutor
    ? tutorMenuItems
    : isRejectedPartner
      ? [{ name: "Corrigir cadastro", href: "/parceiro/corrigir-cadastro", icon: Pencil }]
      : [];
  const partnerStatus = !isPendingPartner
    ? null
    : isRejectedPartner
      ? {
          label: "Cadastro recusado",
          hint: "Corrija os dados apontados e reenvie para análise.",
          className: "bg-red-50 text-red-700 border-red-200",
        }
      : {
          label: "Cadastro em análise",
          hint: "O painel será liberado após a aprovação da equipe Pet+.",
          className: "bg-amber-50 text-amber-800 border-amber-200",
        };

  // Cart visível para anônimos e tutores. Escondido para dashboard users (admin/lojista/hotel/walker)
  const showCart = !isLoading && (!sessionUser || isTutor);

  return (
    <>
      <nav 
        className={cn(
          "sticky top-0 z-50",
          isScrolled 
            ? "bg-white/70 backdrop-blur-md border-b border-white/20 shadow-sm transition-all duration-300" 
            : "bg-white border-b border-slate-100 transition-all duration-300"
        )}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between gap-4">
            
            {/* ── Left Side: Logo ── */}
            <div className="flex items-center shrink-0">
              <Link to="/" className="flex items-center">
                <ImageWithFallback 
                  src={logo} 
                  alt="Pet+ Logo" 
                  className="h-14 w-auto object-contain transition-transform duration-300 hover:scale-102" 
                />
              </Link>
            </div>

            {/* ── Center: Search Bar (Desktop) ── */}
            {/* Busca de produtos: leva ao Shopping com o termo (antes não fazia nada — G19). */}
            <form
              role="search"
              onSubmit={submitSearch}
              className="hidden lg:flex flex-1 max-w-md xl:max-w-xl mx-4 transition-all duration-300"
            >
              <div className="relative w-full group">
                <div className="absolute inset-y-0 left-3.5 flex items-center pointer-events-none">
                  <Search className="h-4 w-4 text-slate-400 group-focus-within:text-[var(--color-primary-500)] transition-colors" />
                </div>
                <input
                  type="search"
                  name="q"
                  aria-label="Buscar produtos no Shopping"
                  placeholder="Buscar produtos no Shopping..."
                  className="block w-full pl-11 pr-4 py-2.5 text-sm bg-slate-50 hover:bg-slate-100/50 border border-slate-200 rounded-full focus:bg-white focus:ring-4 focus:ring-[var(--color-primary-50)] focus:border-[var(--color-primary-300)] transition-all outline-none"
                />
              </div>
            </form>

            {/* ── Right Side: Nav Links + Actions ── */}
            <div className="hidden md:flex items-center gap-6 shrink-0">
              {/* Primary Navigation Links */}
              <nav className="flex items-center gap-6 lg:gap-8" aria-label="Main Navigation">
                {primaryNavItems.map((item) => {
                  const isActive = pathname === item.href;
                  return (
                    <Link
                      key={item.name}
                      to={item.href}
                      className={cn(
                        "relative py-1 text-sm font-semibold text-slate-600 hover:text-slate-900 transition-colors whitespace-nowrap",
                        isActive && "text-[var(--color-primary-700)]"
                      )}
                    >
                      {item.name}
                      {isActive && (
                        <motion.div
                          layoutId="navbar-active-indicator"
                          className="absolute bottom-[-18px] left-0 right-0 h-0.5 bg-[var(--color-primary-500)] rounded-full"
                          transition={{ type: "spring", stiffness: 350, damping: 30 }}
                        />
                      )}
                    </Link>
                  );
                })}

                {/* Institutional Dropdown (Sobre Nós, Parceiros) */}
                <div className="relative" ref={moreDropdownRef}>
                  <button
                    onClick={() => setMoreDropdownOpen(!moreDropdownOpen)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setMoreDropdownOpen(!moreDropdownOpen);
                      }
                    }}
                    className={cn(
                      "flex items-center gap-1.5 py-1 px-1 -mx-1 rounded-md text-sm font-semibold text-slate-600 hover:text-slate-900 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-700)] focus-visible:ring-offset-2",
                      moreDropdownOpen && "text-slate-900"
                    )}
                    aria-expanded={moreDropdownOpen}
                    aria-haspopup="true"
                  >
                    Mais
                    <ChevronDown className={cn(
                      "h-4 w-4 text-slate-400 transition-transform duration-200",
                      moreDropdownOpen && "rotate-180 text-[var(--color-primary-500)]"
                    )} />
                  </button>

                  <AnimatePresence>
                    {moreDropdownOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        transition={{ duration: 0.15, ease: "easeOut" }}
                        className="absolute right-0 mt-3 w-48 bg-white rounded-xl shadow-xl border border-slate-100 py-1.5 z-50 origin-top-right"
                      >
                        {secondaryNavItems.map((item) => (
                          <Link
                            key={item.name}
                            to={item.href}
                            onClick={() => setMoreDropdownOpen(false)}
                            className="flex items-center gap-2.5 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors"
                          >
                            <item.icon className="h-4 w-4 text-slate-400" />
                            {item.name}
                          </Link>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </nav>

              {/* Vertical divider to separate Navigation and Actions */}
              <div className="h-5 w-px bg-slate-200" aria-hidden="true" />

              {/* Cart & Authentication */}
              <div className="flex items-center gap-4">
                {notices}
                {showCart && <CartIconButton variant="desktop" />}
                
                {isLoading ? (
                  <span className="text-sm text-slate-400 font-semibold">...</span>
                ) : !sessionUser ? (
                  <div className="flex items-center gap-1 bg-slate-50 border border-slate-200/80 p-1 rounded-full shadow-sm">
                    <Link 
                      to="/login"
                      className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-200/50 rounded-full transition-all"
                    >
                      <LogIn size={16} />
                      Entrar
                    </Link>
                    <Link 
                      to="/register"
                      className="bg-[var(--color-primary-500)] text-[var(--color-primary-950)] px-5 py-2 rounded-full text-sm font-bold hover:bg-[var(--color-primary-400)] shadow-md shadow-primary-500/20 transition-all transform hover:scale-105"
                    >
                      Cadastrar
                    </Link>
                  </div>
                ) : isDashboardUser ? (
                  <div className="flex items-center gap-3">
                    <Link to="/dashboard">
                      <Button variant="default">Ir para o Dashboard</Button>
                    </Link>
                    <Button 
                      variant="ghost" 
                      className="text-slate-500 hover:text-red-600" 
                      onClick={() => setShowLogoutModal(true)}
                    >
                      <LogOut className="h-4 w-4 mr-2" />
                      Sair
                    </Button>
                  </div>
                ) : showAccountMenu && (
                  <div className="relative" ref={dropdownRef}>
                    <button
                      aria-label={`Menu da conta de ${userName}`}
                      onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setUserDropdownOpen(!userDropdownOpen);
                        }
                      }}
                      aria-expanded={userDropdownOpen}
                      aria-haspopup="true"
                      className={cn(
                        "flex items-center gap-2 pl-1 pr-3 py-1 rounded-full border transition-all duration-200 outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-700)] focus-visible:ring-offset-2",
                        userDropdownOpen 
                          ? "bg-white border-[var(--color-primary-200)] shadow-md ring-4 ring-[var(--color-primary-50)]" 
                          : "bg-slate-50 border-slate-200 hover:border-[var(--color-primary-200)] hover:bg-white hover:shadow-sm"
                      )}
                    >
                      <div className="h-8 w-8 rounded-full bg-gradient-to-br from-[var(--color-primary-400)] to-[var(--color-primary-500)] flex items-center justify-center text-[var(--color-primary-950)] text-xs font-bold shadow-sm">
                        {initials}
                      </div>
                      <span className="text-sm font-semibold text-slate-700 max-w-[120px] truncate">
                        {userName.split(" ")[0]}
                      </span>
                      <ChevronDown className={cn(
                        "h-4 w-4 text-slate-400 transition-transform duration-200",
                        userDropdownOpen && "rotate-180 text-[var(--color-primary-500)]"
                      )} />
                    </button>

                    <AnimatePresence>
                      {userDropdownOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 10 }}
                          transition={{ duration: 0.15 }}
                          className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-xl border border-slate-100 py-2 z-50"
                        >
                          <div className="px-4 py-3 border-b border-slate-100">
                            <p className="font-bold text-slate-900 text-sm">{userName}</p>
                            <p className="text-xs text-slate-500">{userEmail}</p>
                            {partnerStatus && (
                              <div className="mt-2 space-y-1">
                                <span
                                  className={cn(
                                    "inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-semibold",
                                    partnerStatus.className
                                  )}
                                >
                                  {partnerStatus.label}
                                </span>
                                <p className="text-xs text-slate-500">{partnerStatus.hint}</p>
                              </div>
                            )}
                          </div>

                          <div className="py-1">
                            {accountMenuItems.map((item) => (
                              <Link
                                key={item.name}
                                to={item.href}
                                onClick={() => setUserDropdownOpen(false)}
                                className="flex items-center gap-3 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50 transition-colors"
                              >
                                <item.icon className="h-4 w-4" />
                                {item.name}
                              </Link>
                            ))}
                          </div>

                          <div className="border-t border-slate-100 pt-1">
                            <button
                              onClick={() => {
                                setUserDropdownOpen(false);
                                setShowLogoutModal(true);
                              }}
                              className="flex items-center gap-3 w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                            >
                              <LogOut className="h-4 w-4" />
                              Sair da conta
                            </button>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}
              </div>
            </div>

            {/* Mobile Menu Toggle */}
            <div className="-mr-2 flex items-center md:hidden gap-1">
              {notices}
              {showCart && <CartIconButton variant="mobile" />}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                aria-label={mobileMenuOpen ? "Fechar menu" : "Abrir menu"}
                aria-expanded={mobileMenuOpen}
                className="p-2 text-slate-400"
              >
                {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* ── Mobile Menu Overlay ── */}
      {mobileMenuOpen && (
        <div className="md:hidden absolute top-full left-0 w-full z-50 bg-white border-b border-slate-100 shadow-xl overflow-y-auto" style={{ maxHeight: "calc(100vh - 4rem)" }}>
          <div className="px-4 pt-4 pb-6 flex flex-col gap-4">
            {/* Mobile Search */}
            <form role="search" onSubmit={submitSearch} className="relative w-full group">
              <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
                <Search className="h-4 w-4 text-slate-400" />
              </div>
              <input
                type="search"
                name="q"
                aria-label="Buscar produtos no Shopping"
                placeholder="Buscar produtos no Shopping..."
                className="block w-full pl-10 pr-4 py-3 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-700)]"
              />
            </form>
            
            {/* Navegação Pública (Itens do menu) */}
            <div className="flex flex-col gap-2 pt-4">
              {publicNavItems.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    onClick={closeMobile}
                    className={cn(
                      "flex items-center gap-3 px-4 py-3 rounded-xl text-base font-medium transition-colors",
                      isActive 
                        ? "bg-[var(--color-primary-50)] text-[var(--color-primary-700)]" 
                        : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                    )}
                  >
                    <item.icon className="h-5 w-5" />
                    {item.name}
                  </Link>
                );
              })}
            </div>

            <div className="border-t border-slate-100 pt-4 pb-2">
              {isLoading ? (
                <div className="px-4 py-2 text-sm text-slate-400">Carregando perfil...</div>
              ) : !sessionUser ? (
                // Not Logged In Mobile
                <div className="flex flex-col gap-3 px-4">
                  <Link 
                    to="/login"
                    onClick={closeMobile}
                    className="flex items-center justify-center gap-2 w-full py-3 text-sm font-medium text-slate-700 bg-slate-100 rounded-xl hover:bg-slate-200 transition-colors"
                  >
                    <LogIn size={18} />
                    Entrar
                  </Link>
                  <Link 
                    to="/register"
                    onClick={closeMobile}
                    className="flex items-center justify-center w-full py-3 text-sm font-bold text-[var(--color-primary-950)] bg-[var(--color-primary-500)] rounded-xl hover:bg-[var(--color-primary-400)] shadow-md transition-colors"
                  >
                    Cadastrar
                  </Link>
                </div>
              ) : isDashboardUser ? (
                // Admin, Manager, Hotel, Walker Mobile
                <div className="flex flex-col gap-3 px-4">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="h-10 w-10 rounded-full bg-[var(--color-primary-500)] flex items-center justify-center text-[var(--color-primary-950)] text-base font-bold">
                      {initials}
                    </div>
                    <div>
                      <p className="font-bold text-slate-900 text-sm">{userName}</p>
                      <p className="text-xs text-slate-500">{userEmail}</p>
                    </div>
                  </div>
                  <Link to="/dashboard" onClick={closeMobile} className="w-full">
                    <Button variant="default" className="w-full justify-center">Ir para o Dashboard</Button>
                  </Link>
                  <Button 
                    variant="outline" 
                    className="w-full justify-center text-red-600 border-red-100 hover:bg-red-50 hover:text-red-700" 
                    onClick={() => {
                      closeMobile();
                      setShowLogoutModal(true);
                    }}
                  >
                    <LogOut className="h-4 w-4 mr-2" />
                    Sair da conta
                  </Button>
                </div>
              ) : showAccountMenu && (
                // Tutor e parceiro ainda não aprovado (mobile)
                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-3 mb-2 px-4 pt-2">
                    <div className="h-10 w-10 rounded-full bg-[var(--color-primary-500)] flex items-center justify-center text-[var(--color-primary-950)] text-base font-bold shadow-sm">
                      {initials}
                    </div>
                    <div>
                      <p className="font-bold text-slate-900 text-sm">{userName}</p>
                      <p className="text-xs text-slate-500">{userEmail}</p>
                    </div>
                  </div>
                  {partnerStatus && (
                    <div className="mx-4 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
                      <span
                        className={cn(
                          "inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-semibold",
                          partnerStatus.className
                        )}
                      >
                        {partnerStatus.label}
                      </span>
                      <p className="mt-1 text-xs text-slate-600">{partnerStatus.hint}</p>
                    </div>
                  )}

                  <div className="flex flex-col gap-1">
                    {accountMenuItems.map((item) => (
                      <Link
                        key={item.name}
                        to={item.href}
                        onClick={closeMobile}
                        className="flex items-center gap-3 px-4 py-3 text-base font-medium text-slate-600 hover:bg-slate-50 rounded-xl transition-colors"
                      >
                        <item.icon className="h-5 w-5 text-slate-400" />
                        {item.name}
                      </Link>
                    ))}
                  </div>
                  
                  <div className="mt-2 px-4">
                    <button
                      onClick={() => {
                        closeMobile();
                        setShowLogoutModal(true);
                      }}
                      className="flex items-center justify-center gap-2 w-full py-3 text-sm font-medium text-red-600 bg-red-50 rounded-xl hover:bg-red-100 transition-colors"
                    >
                      <LogOut className="h-5 w-5" />
                      Sair da conta
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      </nav>

      

      {/* ── Logout Modal: Dialog acessível (foco preso, Esc, título) — E-34 ── */}
      <Dialog open={showLogoutModal} onOpenChange={(open) => !open && !isLoggingOut && setShowLogoutModal(false)}>
        <DialogContent className="max-w-[calc(100vw-2rem)] rounded-lg sm:max-w-sm">
          {isLoggingOut ? (
            <div role="status" className="flex flex-col items-center justify-center py-6">
              <DialogTitle className="sr-only">Saindo da conta</DialogTitle>
              <Loader2 className="mb-4 h-8 w-8 animate-spin text-[var(--color-primary-700)]" aria-hidden="true" />
              <p className="text-center font-medium text-slate-600">Desconectando...</p>
            </div>
          ) : (
            <>
              <DialogHeader>
                <DialogTitle className="text-xl font-bold text-slate-900">Sair da conta?</DialogTitle>
                <DialogDescription className="text-sm text-slate-600">
                  Tem certeza que deseja desconectar da sua conta?
                </DialogDescription>
              </DialogHeader>
              <div className="mt-2 flex justify-end gap-3">
                <Button variant="outline" onClick={() => setShowLogoutModal(false)}>
                  Cancelar
                </Button>
                <Button variant="destructive" onClick={handleLogout}>
                  Sim, sair
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}