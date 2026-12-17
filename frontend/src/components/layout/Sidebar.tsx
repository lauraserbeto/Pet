import { 
  LayoutDashboard, 
  Calendar as CalendarIcon, 
  Package, 
  Settings, 
  LogOut,
  ClipboardCheck,
  ClipboardList,
  ShoppingCart,
  DollarSign,
  Globe,
  Heart,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Store,
  Users
} from "lucide-react";
import { NavLink, Link, useNavigate } from "react-router";
import { useState } from "react";
import { Button } from "../../components/ui/button";
import { Avatar } from "../../components/ui/avatar";

import { cn } from "../../lib/utils";
import { ImageWithFallback } from "@/app/components/figma/ImageWithFallback";
import logo from "../../assets/pet+/logo-horizontal.png";
import logoCollapsed from "../../assets/pet+/icon-transparente.png";
import { DASHBOARD_ACCESS } from "../../lib/routeAccess";


interface SidebarProps {
  roleId: number | null;
  userName: string;
  onLinkClick?: () => void;
  className?: string;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
  onLogout?: () => void;
  isLoggingOut?: boolean;
  /** Contador por rota, com o texto lido por leitores de tela. */
  badges?: Record<string, { count: number; label: string }>;
}

export function Sidebar({ 
  roleId, 
  userName, 
  onLinkClick, 
  className,
  isCollapsed = false,
  onToggleCollapse,
  onLogout,
  isLoggingOut = false,
  badges = {},
}: SidebarProps) {
  const navigate = useNavigate();

  if (roleId === null) {
    return null;
  }

  const menuItems = [
    { name: 'Visão Geral', href: '/dashboard', icon: LayoutDashboard, end: true },
    { name: 'Aprovações', href: '/dashboard/aprovacoes', icon: ClipboardCheck, end: false },
    { name: 'Avaliações de Pet Sitters', href: '/dashboard/avaliacoes-sitters', icon: Heart, end: false },
    { name: 'Usuários', href: '/dashboard/usuarios', icon: Users, end: false },
    { name: 'Meu Perfil Público', href: '/dashboard/perfil', icon: Store, end: false },
    { name: 'Meus Produtos', href: '/dashboard/products', icon: Package, end: false },
    { name: 'Pedidos', href: '/dashboard/orders', icon: ShoppingCart, end: false },
    { name: 'Agenda', href: '/dashboard/schedule', icon: CalendarIcon, end: false },
    { name: 'Meus Serviços', href: '/dashboard/servicos', icon: ClipboardList, end: false },
    { name: 'Financeiro', href: '/dashboard/financeiro', icon: DollarSign, end: false },
    { name: 'Configurações', href: '/dashboard/settings', icon: Settings, end: false },
  ] as const;

  const allowedItems = menuItems.filter(item => DASHBOARD_ACCESS[item.href].includes(roleId));

  return (
    <aside className={cn(
        "bg-slate-900 text-slate-300 flex flex-col flex-shrink-0 transition-all duration-300 relative",
        isCollapsed ? "w-20" : "w-64",
        className
    )}>
      {/* Collapse Toggle Button (Desktop Only) */}
      <button
        onClick={onToggleCollapse}
        aria-label={isCollapsed ? "Expandir menu lateral" : "Recolher menu lateral"}
        aria-expanded={!isCollapsed}
        className="hidden md:flex absolute -right-3 top-20 bg-slate-800 text-white p-1 rounded-full border border-slate-700 hover:bg-[var(--color-primary-500)] hover:text-[var(--color-primary-950)] transition-colors z-50"
      >
        {isCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
      </button>

      <div className={cn("p-6", isCollapsed && "px-4")}>
         <Link to="/" onClick={onLinkClick} className={cn("flex items-center gap-2 hover:opacity-90 transition-opacity", isCollapsed && "justify-center")}>
          <ImageWithFallback 
            src={isCollapsed ? logoCollapsed : logo} 
            alt="Pet+ Logo" 
            className="h-20 w-auto object-contain transition-all" 
          />
         </Link>
      </div>

      <nav className="flex-1 px-4 space-y-2 overflow-y-auto">
        {allowedItems.map((link) => (
          <NavLink
            key={link.name}
            to={link.href}
            end={link.end}
            onClick={onLinkClick}
            title={isCollapsed ? link.name : ""}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 group",
                isActive
                  ? "bg-[var(--color-primary-500)] text-[var(--color-primary-950)] shadow-md"
                  : "hover:bg-slate-800 hover:text-white",
                isCollapsed && "justify-center px-0"
              )
            }
          >
            <span className="relative shrink-0">
              <link.icon size={20} className="group-hover:scale-110 transition-transform" />
              {isCollapsed && !!badges[link.href]?.count && (
                <span
                  aria-hidden="true"
                  className="absolute -right-1.5 -top-1.5 h-2.5 w-2.5 rounded-full bg-red-600 ring-2 ring-slate-900"
                />
              )}
            </span>
            {!isCollapsed && <span className="font-medium leading-snug">{link.name}</span>}
            {!!badges[link.href]?.count && (
              <>
                {!isCollapsed && (
                  <span
                    aria-hidden="true"
                    className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1.5 text-xs font-bold text-white"
                  >
                    {badges[link.href].count > 99 ? "99+" : badges[link.href].count}
                  </span>
                )}
                <span className="sr-only">{badges[link.href].label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Support & Site Area */}
      <div className={cn("p-4 border-t border-slate-800", isCollapsed && "px-2")}>
        <Link
          to="/"
          onClick={onLinkClick}
          className={cn(
            "w-full flex items-center gap-3 px-4 py-3 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-all duration-200 group font-medium mb-1",
            isCollapsed && "justify-center px-0"
          )}
        >
          <Globe size={20} className="group-hover:rotate-12 transition-transform text-[var(--color-primary-500)]" />
          {!isCollapsed && <span>Ir para o Site</span>}
        </Link>

        <button
          onClick={onLogout}

          disabled={isLoggingOut}
          title={isCollapsed ? "Sair da conta" : ""}
          className={cn(
            "w-full flex items-center gap-3 px-4 py-3 rounded-lg text-slate-400 hover:text-white hover:bg-red-500/10 transition-all duration-200 group font-medium",
            isCollapsed && "justify-center px-0"
          )}
        >
          {isLoggingOut ? (
            <Loader2 size={20} className="animate-spin" />
          ) : (
            <LogOut size={20} className="group-hover:rotate-12 transition-transform" />
          )}
          {!isCollapsed && <span>{isLoggingOut ? "Saindo..." : "Sair da conta"}</span>}
        </button>
      </div>
    </aside>
  );
}
