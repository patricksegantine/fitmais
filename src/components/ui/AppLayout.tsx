import React, { useEffect, useRef, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Bike,
  ChevronDown,
  ClipboardList,
  Dumbbell,
  LayoutDashboard,
  LogOut,
  Power,
  RotateCcw,
  Settings,
  User,
  UserCheck,
  Users,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { toggleTurnoTreinador } from '../../lib/api';
import { resetDemoDb } from '../../lib/demoStore';
import { AvatarPerfil } from './AvatarPerfil';
import { Badge } from './Badge';

function ProfileDropdown({
  align = 'right',
  direction = 'down',
  showJornada = false,
}: {
  align?: 'left' | 'right';
  direction?: 'down' | 'up';
  showJornada?: boolean;
}) {
  const { perfil, signOut, refreshPerfil } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [toggling, setToggling] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  if (!perfil) return null;

  async function handleToggleJornada() {
    if (!perfil) return;
    setToggling(true);
    try {
      await toggleTurnoTreinador(perfil.id, !perfil.em_turno);
      await refreshPerfil();
      setOpen(false);
    } finally {
      setToggling(false);
    }
  }

  async function handleSignOut() {
    setOpen(false);
    await signOut();
    navigate('/login');
  }

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="min-h-[44px] flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl hover:bg-brand-elevated transition-colors text-left w-full"
        aria-expanded={open}
        aria-label="Menu do perfil"
      >
        <div className="relative shrink-0">
          <AvatarPerfil nome={perfil.nome} avatarUrl={perfil.avatar_url} size="sm" />
          {showJornada && (
            <span
              className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-brand-surface ${
                perfil.em_turno ? 'bg-emerald-400' : 'bg-zinc-500'
              }`}
            />
          )}
        </div>
        <div className="min-w-0 flex-1 hidden sm:block">
          <p className="text-sm font-bold text-white leading-tight truncate">
            {perfil.nome}
          </p>
          <p className="text-[11px] text-zinc-400 truncate">
            {showJornada
              ? perfil.em_turno
                ? 'Em jornada'
                : 'Fora de jornada'
              : perfil.role.toUpperCase()}
          </p>
        </div>
        <ChevronDown
          className={`w-4 h-4 text-zinc-400 shrink-0 transition-transform ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div
          className={`absolute z-50 w-64 rounded-2xl bg-brand-card border border-brand-border shadow-2xl overflow-hidden ${
            align === 'right' ? 'right-0' : 'left-0'
          } ${direction === 'up' ? 'bottom-full mb-2' : 'top-full mt-2'}`}
        >
          {/* Cabeçalho do Menu estilo YouTube */}
          <div className="px-4 py-3.5 border-b border-brand-border flex items-center gap-3 bg-brand-surface/70">
            <AvatarPerfil nome={perfil.nome} avatarUrl={perfil.avatar_url} size="md" />
            <div className="min-w-0">
              <p className="text-sm font-bold text-white truncate">{perfil.nome}</p>
              <p className="text-xs text-zinc-400 truncate">
                {perfil.email || perfil.role.toUpperCase()}
              </p>
            </div>
          </div>

          <div className="py-1.5">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                navigate('/perfil');
              }}
              className="w-full px-4 py-2.5 text-sm text-zinc-200 hover:bg-brand-elevated hover:text-white flex items-center gap-3 text-left transition-colors"
            >
              <User className="w-4 h-4 text-brand-orange" />
              Meus dados
            </button>

            {showJornada && (
              <>
                <div className="my-1.5 border-t border-brand-border" />
                <button
                  type="button"
                  disabled={toggling}
                  onClick={handleToggleJornada}
                  className="w-full px-4 py-2.5 text-sm text-zinc-200 hover:bg-brand-elevated hover:text-white flex items-center justify-between gap-3 text-left transition-colors disabled:opacity-50"
                >
                  <span className="flex items-center gap-3">
                    <Power
                      className={`w-4 h-4 ${
                        perfil.em_turno ? 'text-amber-400' : 'text-emerald-400'
                      }`}
                    />
                    {perfil.em_turno ? 'Finalizar jornada' : 'Iniciar jornada'}
                  </span>
                  <span
                    className={`w-2.5 h-2.5 rounded-full ${
                      perfil.em_turno ? 'bg-emerald-400' : 'bg-zinc-500'
                    }`}
                  />
                </button>
              </>
            )}

            <div className="my-1.5 border-t border-brand-border" />

            <button
              type="button"
              onClick={handleSignOut}
              className="w-full px-4 py-2.5 text-sm text-red-300 hover:bg-red-500/15 flex items-center gap-3 text-left transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Sair
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export function AppLayout({ children }: { children: React.ReactNode }) {
  const { perfil, isDemo } = useAuth();
  const isAdm = perfil?.role === 'admin' || perfil?.role === 'recepcao';

  function handleResetDemo() {
    resetDemoDb();
    window.location.reload();
  }

  if (!isAdm) {
    // Layout Tablet (Treinador) — Resetar Demo à esquerda ao lado de Modo Demo; Perfil estilo YouTube à direita
    return (
      <div className="min-h-screen bg-brand-bg text-zinc-100 flex flex-col">
        <header className="sticky top-0 z-30 bg-brand-surface/95 backdrop-blur border-b border-brand-border px-4 sm:px-6 py-2.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <img
              src="/logo.jpg"
              alt="FitMais"
              className="h-9 w-auto rounded-lg object-contain bg-[#292929] px-1.5"
            />
            {isDemo && (
              <>
                <Badge color="indigo">Modo Demo</Badge>
                <button
                  type="button"
                  onClick={handleResetDemo}
                  title="Resetar dados demo"
                  className="min-h-[36px] px-3 rounded-xl bg-brand-elevated hover:bg-zinc-600 text-zinc-300 text-xs font-medium flex items-center gap-1.5 border border-brand-border transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Resetar Demo</span>
                </button>
              </>
            )}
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

            <ProfileDropdown align="right" direction="down" showJornada />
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
        <div className="p-4 border-b border-brand-border flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 flex-wrap">
            <img
              src="/logo.jpg"
              alt="FitMais"
              className="h-9 w-auto rounded-lg object-contain"
            />
            {isDemo && (
              <div className="flex items-center gap-1.5">
                <Badge color="indigo">Demo</Badge>
                <button
                  type="button"
                  onClick={handleResetDemo}
                  title="Resetar Dados Demo"
                  className="p-1.5 rounded-lg bg-brand-elevated hover:bg-zinc-600 text-zinc-300 border border-brand-border transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          <div className="lg:hidden">
            <ProfileDropdown align="right" direction="down" />
          </div>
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

        <div className="p-3 border-t border-brand-border hidden lg:block">
          <ProfileDropdown align="left" direction="up" />
        </div>
      </aside>

      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
        <div className="max-w-7xl mx-auto">{children}</div>
      </main>
    </div>
  );
}
