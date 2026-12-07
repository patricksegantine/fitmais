import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Bike,
  ClipboardList,
  Dumbbell,
  KeyRound,
  LayoutDashboard,
  LogOut,
  RotateCcw,
  Settings,
  UserCheck,
  Users,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { resetDemoDb } from '../../lib/demoStore';
import { AvatarPerfil } from './AvatarPerfil';
import { Badge } from './Badge';

export function AppLayout({ children }: { children: React.ReactNode }) {
  const { perfil, isDemo, signOut } = useAuth();
  const navigate = useNavigate();

  const isAdm = perfil?.role === 'admin' || perfil?.role === 'recepcao';

  async function handleSignOut() {
    await signOut();
    navigate('/login');
  }

  if (!isAdm) {
    // Layout Tablet (Treinador) — Touch-first, máximo de área útil
    return (
      <div className="min-h-screen bg-brand-bg text-zinc-100 flex flex-col">
        <header className="sticky top-0 z-30 bg-brand-surface/95 backdrop-blur border-b border-brand-border px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img
              src="/logo.jpg"
              alt="FitMais"
              className="h-9 w-auto rounded-lg object-contain bg-[#292929] px-1.5"
            />
            <div className="hidden sm:block h-6 w-px bg-brand-border" />
            <button
              type="button"
              onClick={() => navigate('/perfil')}
              title="Abrir Meu Perfil"
              className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl hover:bg-brand-elevated transition-colors text-left"
            >
              <AvatarPerfil
                nome={perfil?.nome ?? 'T'}
                avatarUrl={perfil?.avatar_url}
                size="sm"
              />
              <div>
                <p className="text-sm font-bold text-white leading-tight">{perfil?.nome}</p>
                <p className="text-xs text-zinc-400">Meu Perfil • Treinador</p>
              </div>
            </button>
            {isDemo && <Badge color="indigo">Modo Demo</Badge>}
          </div>

          <div className="flex items-center gap-2">
            <NavLink
              to="/treinador"
              end
              className={({ isActive }) =>
                `min-h-[44px] px-3.5 rounded-xl text-sm font-semibold flex items-center gap-2 border transition-colors ${
                  isActive
                    ? 'bg-brand-orange text-white border-brand-orange'
                    : 'bg-brand-elevated text-zinc-200 border-brand-border hover:bg-zinc-600'
                }`
              }
            >
              <Dumbbell className="w-4 h-4" />
              <span className="hidden sm:inline">Salão</span>
            </NavLink>
            <NavLink
              to="/treinador/relatorios"
              className={({ isActive }) =>
                `min-h-[44px] px-3.5 rounded-xl text-sm font-semibold flex items-center gap-2 border transition-colors ${
                  isActive
                    ? 'bg-brand-orange text-white border-brand-orange'
                    : 'bg-brand-elevated text-zinc-200 border-brand-border hover:bg-zinc-600'
                }`
              }
            >
              <BarChart3 className="w-4 h-4" />
              <span className="hidden sm:inline">Relatórios</span>
            </NavLink>
            {isDemo && (
              <button
                onClick={() => {
                  resetDemoDb();
                  window.location.reload();
                }}
                title="Resetar dados demo"
                className="min-h-[44px] px-3 rounded-xl bg-brand-elevated hover:bg-zinc-600 text-zinc-300 text-xs font-medium flex items-center gap-1.5 transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                <span className="hidden sm:inline">Resetar Demo</span>
              </button>
            )}
            <button
              onClick={handleSignOut}
              className="min-h-[44px] px-4 rounded-xl bg-brand-elevated hover:bg-red-500/20 hover:text-red-300 text-zinc-200 text-sm font-semibold flex items-center gap-2 border border-brand-border transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Sair
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    );
  }

  // Layout Desktop (ADM / Recepção)
  const navItems = [
    { to: '/adm', label: 'Recepção / Check-in', icon: LayoutDashboard, end: true },
    { to: '/adm/bike', label: 'Agenda de Bike', icon: Bike },
    { to: '/adm/alunos', label: 'Alunos', icon: Users },
    { to: '/adm/fichas', label: 'Fichas de Treino', icon: ClipboardList },
    { to: '/adm/treinadores', label: 'Treinadores', icon: UserCheck },
    { to: '/adm/equipamentos', label: 'Equipamentos', icon: Dumbbell },
    { to: '/adm/relatorios', label: 'Relatórios', icon: BarChart3 },
    { to: '/adm/configuracoes', label: 'Configurações', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-brand-bg text-zinc-100 flex flex-col lg:flex-row">
      <aside className="w-full lg:w-64 bg-brand-surface border-b lg:border-b-0 lg:border-r border-brand-border flex flex-col shrink-0">
        <div className="p-5 border-b border-brand-border flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <img
              src="/logo.jpg"
              alt="FitMais"
              className="h-10 w-auto rounded-lg object-contain"
            />
            {isDemo && <Badge color="indigo">Demo</Badge>}
          </div>
          <button
            type="button"
            onClick={() => navigate('/perfil')}
            title="Meu Perfil"
            className="lg:hidden rounded-full hover:ring-2 hover:ring-brand-orange transition-all"
          >
            <AvatarPerfil
              nome={perfil?.nome ?? 'U'}
              avatarUrl={perfil?.avatar_url}
              size="sm"
            />
          </button>
        </div>

        <nav className="flex lg:flex-col gap-1 p-3 overflow-x-auto flex-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-colors ${
                  isActive
                    ? 'bg-brand-orange text-white shadow-sm shadow-brand-orange/25'
                    : 'text-zinc-300 hover:bg-brand-elevated hover:text-white'
                }`
              }
            >
              <item.icon className="w-4 h-4 shrink-0" />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-brand-border hidden lg:flex flex-col gap-3">
          <button
            type="button"
            onClick={() => navigate('/perfil')}
            className="w-full p-2 rounded-xl hover:bg-brand-elevated flex items-center gap-3 text-left transition-colors"
          >
            <AvatarPerfil
              nome={perfil?.nome ?? 'U'}
              avatarUrl={perfil?.avatar_url}
              size="md"
            />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-white truncate">{perfil?.nome}</p>
              <p className="text-xs text-zinc-400 uppercase tracking-wider">
                {perfil?.role} • Perfil
              </p>
            </div>
          </button>
          {isDemo && (
            <button
              onClick={() => {
                resetDemoDb();
                window.location.reload();
              }}
              className="w-full px-3 py-2 rounded-xl bg-brand-elevated hover:bg-zinc-600 text-zinc-300 text-xs font-medium flex items-center justify-center gap-2 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Resetar Dados Demo
            </button>
          )}
          <button
            onClick={() => navigate('/redefinir-senha')}
            className="w-full px-3 py-2 rounded-xl bg-brand-elevated hover:bg-zinc-600 text-zinc-200 text-xs font-medium flex items-center justify-center gap-2 border border-brand-border transition-colors"
          >
            <KeyRound className="w-3.5 h-3.5" />
            Alterar Minha Senha
          </button>
          <button
            onClick={handleSignOut}
            className="w-full px-3 py-2 rounded-xl bg-brand-elevated hover:bg-red-500/20 hover:text-red-300 text-zinc-300 text-sm font-medium flex items-center justify-center gap-2 border border-brand-border transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sair / Trocar Perfil
          </button>
        </div>
      </aside>

      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
        <div className="max-w-7xl mx-auto">{children}</div>
      </main>
    </div>
  );
}
