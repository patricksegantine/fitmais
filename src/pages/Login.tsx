import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Dumbbell, Lock, Mail, Monitor, Tablet } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { isSupabaseConfigured } from '../lib/supabase';
import { getDemoDb } from '../lib/demoStore';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';

export function Login() {
  const { signIn, signInDemo } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const demoPerfis = getDemoDb().perfis.filter((p) => p.ativo);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await signIn(email, password);
      navigate('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha ao autenticar');
    } finally {
      setLoading(false);
    }
  }

  function handleDemo(perfilId: string, role: string) {
    signInDemo(perfilId);
    navigate(role === 'treinador' ? '/treinador' : '/adm');
  }

  return (
    <div className="min-h-screen bg-brand-bg flex items-center justify-center p-4">
      <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
        {/* Card de Login */}
        <Card className="p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-6">
              <img src="/logo.jpg" alt="FitMais" className="h-12 w-auto rounded-xl" />
              <Badge color={isSupabaseConfigured ? 'green' : 'amber'}>
                {isSupabaseConfigured ? 'Supabase Conectado' : 'Modo Demo Local'}
              </Badge>
            </div>

            <h1 className="text-2xl font-bold text-white">Acessar FitMais</h1>
            <p className="text-sm text-zinc-400 mt-1">
              Gestão operacional em tempo real para recepção e treinadores.
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                  E-mail
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="recepcao@fitmais.com"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-brand-surface border border-brand-border text-white placeholder-zinc-500 focus:outline-none focus:border-brand-orange"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                  Senha
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-brand-surface border border-brand-border text-white placeholder-zinc-500 focus:outline-none focus:border-brand-orange"
                  />
                </div>
              </div>

              {error && (
                <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/40 text-xs text-red-300">
                  {error}
                </div>
              )}

              <Button type="submit" disabled={loading} className="w-full py-3">
                {loading ? 'Entrando...' : 'Entrar com Supabase'}
                <ArrowRight className="w-4 h-4" />
              </Button>
            </form>
          </div>

          <p className="text-xs text-zinc-500 mt-6">
            Configure <code className="text-zinc-300">.env</code> com{' '}
            <code className="text-zinc-300">VITE_SUPABASE_URL</code> e{' '}
            <code className="text-zinc-300">VITE_SUPABASE_ANON_KEY</code> para uso em produção.
          </p>
        </Card>

        {/* Card de Acesso Rápido Demo */}
        <Card highlight="indigo" className="p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-indigo-300 text-xs font-semibold uppercase tracking-wider mb-2">
              <Dumbbell className="w-4 h-4 text-brand-orange" />
              Teste Imediato (Sem Backend)
            </div>
            <h2 className="text-xl font-bold text-white">Acesso Rápido Demo</h2>
            <p className="text-sm text-zinc-400 mt-1">
              Simule a operação da Recepção (Desktop) e do Treinador (Tablet) com dados
              sincronizados localmente.
            </p>

            <div className="mt-6 space-y-3">
              {demoPerfis.map((p) => (
                <button
                  key={p.id}
                  onClick={() => handleDemo(p.id, p.role)}
                  className="w-full p-4 rounded-xl bg-brand-surface hover:bg-brand-elevated border border-brand-border hover:border-brand-orange/60 flex items-center justify-between gap-3 text-left transition-all group"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                        p.role === 'treinador'
                          ? 'bg-brand-indigo/60 text-indigo-200'
                          : 'bg-brand-orange/20 text-brand-orange'
                      }`}
                    >
                      {p.role === 'treinador' ? (
                        <Tablet className="w-5 h-5" />
                      ) : (
                        <Monitor className="w-5 h-5" />
                      )}
                    </div>
                    <div>
                      <p className="font-semibold text-white group-hover:text-brand-orange transition-colors">
                        {p.nome}
                      </p>
                      <p className="text-xs text-zinc-400">
                        {p.role === 'treinador'
                          ? `Tablet Treinador • ${p.em_turno ? 'Em turno' : 'Fora de turno'}`
                          : 'Desktop Recepção / ADM'}
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-zinc-500 group-hover:text-brand-orange transition-colors" />
                </button>
              ))}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
