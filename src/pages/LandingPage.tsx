import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Bike,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Dumbbell,
  Monitor,
  Radio,
  ShieldCheck,
  Sparkles,
  Tablet,
  Users,
} from 'lucide-react';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { useAuth } from '../contexts/AuthContext';

const FEATURES = [
  {
    icon: Users,
    badge: 'Regra Crítica',
    color: 'orange' as const,
    title: 'Limite de 4 Alunos por Treinador',
    description:
      'Controle visual de lotação (0/4 a 4/4) em tempo real na recepção, com trava rígida garantida diretamente no banco de dados.',
  },
  {
    icon: Radio,
    badge: 'Tempo Real',
    color: 'green' as const,
    title: 'Sincronização Instantânea',
    description:
      'Assim que a recepção faz o check-in, o aluno aparece imediatamente no tablet do treinador via Supabase Realtime.',
  },
  {
    icon: ClipboardList,
    badge: 'Ciclo 6 Semanas',
    color: 'indigo' as const,
    title: 'Rotação Automática & Fichas',
    description:
      'Detecção automática da próxima divisão do dia (A → B → C), alerta de renovação após 6 semanas e duplicação rápida de fichas.',
  },
  {
    icon: Sparkles,
    badge: 'Na Hora',
    color: 'indigo' as const,
    title: 'Treino Customizado Avulso',
    description:
      'O treinador pode adaptar o treino no tablet na hora (dor, restrição ou aparelho ocupado) sem perder o histórico.',
  },
  {
    icon: Bike,
    badge: 'Agenda',
    color: 'orange' as const,
    title: 'Aulas de Bike por Horário',
    description:
      'Grade configurável de horários com treinador responsável, limite de bikes por turma, check-in somente bike e histórico separado.',
  },
  {
    icon: AlertTriangle,
    badge: 'Segurança',
    color: 'amber' as const,
    title: 'Alertas de Restrições Médicas',
    description:
      'Banners de destaque automático no check-in e no tablet do treinador sempre que o aluno tiver observações médicas.',
  },
];

export function LandingPage() {
  const { perfil } = useAuth();
  const dashboardPath = perfil?.role === 'treinador' ? '/treinador' : '/adm';

  return (
    <div className="min-h-screen bg-brand-bg text-zinc-100 flex flex-col">
      {/* Navbar */}
      <header className="sticky top-0 z-30 bg-brand-surface/95 backdrop-blur border-b border-brand-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-3">
            <img src="/logo.jpg" alt="FitMais" className="h-10 w-auto rounded-lg" />
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-zinc-300">
            <a href="#funcionalidades" className="hover:text-brand-orange transition-colors">
              Funcionalidades
            </a>
            <a href="#fluxos" className="hover:text-brand-orange transition-colors">
              Recepção &amp; Tablet
            </a>
            <a href="#operacao" className="hover:text-brand-orange transition-colors">
              Gestão Completa
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            {perfil ? (
              <Link to={dashboardPath}>
                <Button>
                  Ir para o Painel
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            ) : (
              <Link to="/login">
                <Button>
                  Entrar no Sistema
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden border-b border-brand-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-24 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-6">
              <Badge color="orange">
                <Dumbbell className="w-3.5 h-3.5" />
                Gestão Operacional de Salão de Musculação &amp; Bike
              </Badge>

              <h1 className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight leading-tight">
                Fim das fichas de papel.{' '}
                <span className="text-brand-orange">Controle total do salão</span> em tempo real.
              </h1>

              <p className="text-base sm:text-lg text-zinc-300 max-w-2xl leading-relaxed">
                O <strong>FitMais</strong> conecta a recepção (Desktop) diretamente aos
                tablets dos treinadores: organize o limite de 4 alunos por treinador, sugira
                automaticamente a divisão do dia, gerencie aulas de bike e registre cada
                treino com agilidade.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link to={perfil ? dashboardPath : '/login'}>
                  <Button size="lg">
                    {perfil ? 'Acessar Meu Painel' : 'Acessar Sistema / Login'}
                    <ArrowRight className="w-5 h-5" />
                  </Button>
                </Link>
                <a href="#funcionalidades">
                  <Button size="lg" variant="secondary">
                    Conhecer Recursos
                  </Button>
                </a>
              </div>

              <div className="flex flex-wrap items-center gap-5 pt-2 text-xs text-zinc-400">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  Instalável como PWA no Tablet
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  Supabase Realtime + RLS
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  Modo Demo incluso para testes
                </span>
              </div>
            </div>

            {/* Card ilustrativo do fluxo */}
            <div className="lg:col-span-5">
              <Card highlight="indigo" className="p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-indigo-300">
                    Operação ao Vivo
                  </span>
                  <Badge color="green">
                    <Radio className="w-3 h-3 animate-pulse" />
                    Online
                  </Badge>
                </div>

                <div className="space-y-3">
                  <div className="p-3.5 rounded-xl bg-brand-surface border border-brand-border flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-white text-sm">Treinador Carlos Silva</p>
                      <p className="text-xs text-zinc-400">2 alunos ativos no salão</p>
                    </div>
                    <Badge color="orange">2/4 vagas</Badge>
                  </div>

                  <div className="p-3.5 rounded-xl bg-brand-surface border border-brand-border flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-white text-sm">Check-in: João Pedro</p>
                      <p className="text-xs text-zinc-400">
                        Sugestão automática • Semana 3 de 6
                      </p>
                    </div>
                    <Badge color="indigo">Treino B</Badge>
                  </div>

                  <div className="p-3.5 rounded-xl bg-brand-surface border border-brand-border flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-white text-sm">Agenda Bike • 18:00</p>
                      <p className="text-xs text-zinc-400">Turma com vagas disponíveis</p>
                    </div>
                    <Badge color="green">4/12 bikes</Badge>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </section>

        {/* Funcionalidades */}
        <section id="funcionalidades" className="py-16 sm:py-20 max-w-7xl mx-auto px-4 sm:px-6">
          <div className="max-w-2xl mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold text-white">
              Tudo que o salão precisa no dia a dia
            </h2>
            <p className="text-zinc-400 mt-2">
              Desenvolvido para eliminar gargalos na recepção e dar autonomia ao treinador no
              atendimento presencial.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map((f) => (
              <Card key={f.title} className="p-6 space-y-3 hover:border-brand-orange/50 transition-colors">
                <div className="flex items-center justify-between">
                  <div className="w-11 h-11 rounded-xl bg-brand-orange/15 text-brand-orange flex items-center justify-center">
                    <f.icon className="w-5 h-5" />
                  </div>
                  <Badge color={f.color}>{f.badge}</Badge>
                </div>
                <h3 className="text-lg font-bold text-white">{f.title}</h3>
                <p className="text-sm text-zinc-400 leading-relaxed">{f.description}</p>
              </Card>
            ))}
          </div>
        </section>

        {/* Dois Fluxos */}
        <section id="fluxos" className="py-16 bg-brand-surface border-y border-brand-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card highlight="orange" className="p-6 sm:p-8 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-brand-orange/20 text-brand-orange flex items-center justify-center">
                  <Monitor className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">ADM &amp; Recepção (Desktop)</h3>
                  <p className="text-xs text-zinc-400">Painel operacional central</p>
                </div>
              </div>
              <ul className="space-y-2.5 text-sm text-zinc-300">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-brand-orange shrink-0 mt-0.5" />
                  Check-in rápido com autocomplete de aluno e treinador, ou check-in somente Bike.
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-brand-orange shrink-0 mt-0.5" />
                  Monitoramento de vagas por treinador e agenda de aulas de bike por horário.
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-brand-orange shrink-0 mt-0.5" />
                  Cadastro de alunos com último treino, ficha rápida e histórico completo.
                </li>
              </ul>
            </Card>

            <Card highlight="indigo" className="p-6 sm:p-8 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-brand-indigo/60 text-indigo-200 flex items-center justify-center">
                  <Tablet className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">Treinador (Tablet Touch-First)</h3>
                  <p className="text-xs text-zinc-400">Interface ampla para uso no salão</p>
                </div>
              </div>
              <ul className="space-y-2.5 text-sm text-zinc-300">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-indigo-300 shrink-0 mt-0.5" />
                  Grid 2×2 com até 4 alunos simultâneos, barra de progresso e tempo decorrido.
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-indigo-300 shrink-0 mt-0.5" />
                  Checklist com botões grandes e ajuste rápido de carga (- / +) durante a execução.
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-indigo-300 shrink-0 mt-0.5" />
                  Montador de treino customizado na hora e histórico das últimas sessões.
                </li>
              </ul>
            </Card>
          </div>
        </section>

        {/* Gestão & Configurações */}
        <section id="operacao" className="py-16 max-w-7xl mx-auto px-4 sm:px-6">
          <Card className="p-8 sm:p-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="flex items-center gap-2 text-brand-orange text-xs font-bold uppercase tracking-wider">
                <CalendarClock className="w-4 h-4" />
                Configurações da Academia
              </div>
              <h2 className="text-2xl font-bold text-white">
                Horários de funcionamento, feriados e grade de Bike em um só lugar
              </h2>
              <p className="text-sm text-zinc-400">
                Defina dias de abertura, feriados e horários de bike com treinadores
                responsáveis. Tudo integrado com controle de acesso via Supabase RLS.
              </p>
            </div>

            <Link to={perfil ? dashboardPath : '/login'} className="shrink-0">
              <Button size="lg">
                <ShieldCheck className="w-5 h-5" />
                {perfil ? 'Abrir Painel' : 'Fazer Login'}
              </Button>
            </Link>
          </Card>
        </section>
      </main>

      <footer className="border-t border-brand-border bg-brand-surface py-6 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-zinc-400">
          <div className="flex items-center gap-2.5">
            <img src="/logo.jpg" alt="FitMais" className="h-6 w-auto rounded" />
            <span>FitMais — Gestão Operacional de Musculação</span>
          </div>
          <Link to="/login" className="text-brand-orange hover:underline font-semibold">
            Acessar área restrita →
          </Link>
        </div>
      </footer>
    </div>
  );
}
