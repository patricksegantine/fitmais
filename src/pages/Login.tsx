import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Dumbbell,
  KeyRound,
  Lock,
  Mail,
  Monitor,
  Tablet,
} from 'lucide-react';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Modal } from '../components/ui/Modal';
import { useAuth } from '../contexts/AuthContext';
import { solicitarResetSenha } from '../lib/api';
import { getDemoDb } from '../lib/demoStore';
import { isSupabaseConfigured } from '../lib/supabase';

export function Login() {
  const { signIn, signInDemo } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Modal "Esqueci minha senha"
  const [resetOpen, setResetOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetLoading, setResetLoading] = useState(false);
  const [resetMsg, setResetMsg] = useState<string | null>(null);
  const [resetErr, setResetErr] = useState<string | null>(null);

  const demoPerfis = !isSupabaseConfigured
    ? getDemoDb().perfis.filter((p) => p.ativo)
    : [];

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

  async function handleRequestReset(e: React.FormEvent) {
    e.preventDefault();
    setResetErr(null);
    setResetMsg(null);
    setResetLoading(true);
    try {
      const msg = await solicitarResetSenha(resetEmail);
      setResetMsg(msg);
    } catch (err) {
      setResetErr(err instanceof Error ? err.message : 'Erro ao solicitar redefinição');
    } finally {
      setResetLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-brand-bg flex items-center justify-center p-4">
      <div
        className={`w-full ${
          isSupabaseConfigured ? 'max-w-md' : 'max-w-4xl grid grid-cols-1 md:grid-cols-2'
        } gap-6 items-stretch`}
      >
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
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400">
                    Senha
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setResetEmail(email);
                      setResetMsg(null);
                      setResetErr(null);
                      setResetOpen(true);
                    }}
                    className="text-xs text-brand-orange hover:underline font-medium"
                  >
                    Esqueci minha senha
                  </button>
                </div>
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
                {loading ? 'Entrando...' : 'Entrar'}
                <ArrowRight className="w-4 h-4" />
              </Button>
            </form>
          </div>

          {!isSupabaseConfigured && (
            <p className="text-xs text-zinc-500 mt-6">
              Configure <code className="text-zinc-300">.env</code> com{' '}
              <code className="text-zinc-300">VITE_SUPABASE_URL</code> e{' '}
              <code className="text-zinc-300">VITE_SUPABASE_ANON_KEY</code> para produção.
            </p>
          )}
        </Card>

        {/* Card de Acesso Rápido Demo (Exibido apenas quando Supabase NÃO está configurado) */}
        {!isSupabaseConfigured && (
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
        )}
      </div>

      {/* Modal Esqueci Minha Senha */}
      <Modal
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        title="Recuperar Acesso"
        subtitle="Enviaremos um link com token válido por 15 minutos para o seu e-mail."
        maxWidth="md"
      >
        {resetMsg ? (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-sm text-emerald-200 flex items-start gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              <span>{resetMsg}</span>
            </div>
            <Button className="w-full" onClick={() => setResetOpen(false)}>
              Fechar
            </Button>
          </div>
        ) : (
          <form onSubmit={handleRequestReset} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                E-mail cadastrado
              </label>
              <input
                type="email"
                required
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
                placeholder="seu.email@fitmais.com"
                className="w-full px-3.5 py-2.5 rounded-xl bg-brand-surface border border-brand-border text-white focus:outline-none focus:border-brand-orange"
              />
            </div>

            {resetErr && (
              <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/40 text-xs text-red-300">
                {resetErr}
              </div>
            )}

            <div className="flex justify-end gap-2">
              <Button type="button" variant="ghost" onClick={() => setResetOpen(false)}>
                Cancelar
              </Button>
              <Button type="submit" disabled={resetLoading}>
                <KeyRound className="w-4 h-4" />
                {resetLoading ? 'Enviando...' : 'Enviar Link de Reset'}
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
