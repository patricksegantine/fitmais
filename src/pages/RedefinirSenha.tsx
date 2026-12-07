import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Circle, KeyRound, Lock } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { useAuth } from '../contexts/AuthContext';
import { alterarPropriaSenha, confirmarResetSenha } from '../lib/api';
import { checkPasswordStrength, getPasswordError, isStrongPassword } from '../lib/passwordPolicy';

export function RedefinirSenha() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const { perfil } = useAuth();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const checks = checkPasswordStrength(password);
  const strong = isStrongPassword(password);
  const matches = password.length > 0 && password === confirmPassword;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const policyErr = getPasswordError(password);
    if (policyErr) {
      setError(policyErr);
      return;
    }
    if (!matches) {
      setError('A confirmação de senha não confere.');
      return;
    }

    setLoading(true);
    try {
      if (token) {
        const msg = await confirmarResetSenha(token, password);
        setSuccess(msg);
      } else if (perfil) {
        await alterarPropriaSenha(password);
        setSuccess('Sua senha foi atualizada com sucesso!');
      } else {
        setError('Token de redefinição ausente. Solicite um novo link na tela de login.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao redefinir senha');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-brand-bg flex items-center justify-center p-4">
      <Card className="w-full max-w-md p-6 sm:p-8 space-y-6">
        <div className="flex items-center justify-between">
          <img src="/logo.jpg" alt="FitMais" className="h-10 w-auto rounded-lg" />
          <Link
            to={perfil ? (perfil.role === 'treinador' ? '/treinador' : '/adm') : '/login'}
            className="text-xs text-zinc-400 hover:text-white flex items-center gap-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Voltar
          </Link>
        </div>

        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <KeyRound className="w-6 h-6 text-brand-orange" />
            {token ? 'Redefinir Senha' : 'Alterar Minha Senha'}
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            {token
              ? 'Crie uma nova senha forte para sua conta (link válido por 15 minutos).'
              : 'Defina uma nova senha forte para o seu acesso.'}
          </p>
        </div>

        {success ? (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-sm text-emerald-200 flex items-start gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              <span>{success}</span>
            </div>
            <Link to="/login" className="block">
              <Button className="w-full">Ir para o Login</Button>
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                Nova Senha
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-brand-surface border border-brand-border text-white focus:outline-none focus:border-brand-orange"
                />
              </div>
            </div>

            {/* Checklist de Senha Forte */}
            <div className="p-3.5 rounded-xl bg-brand-surface border border-brand-border space-y-1.5">
              {checks.map((c) => (
                <div
                  key={c.id}
                  className={`flex items-center gap-2 text-xs ${
                    c.passed ? 'text-emerald-300' : 'text-zinc-400'
                  }`}
                >
                  {c.passed ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  ) : (
                    <Circle className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                  )}
                  <span>{c.label}</span>
                </div>
              ))}
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                Confirmar Nova Senha
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-brand-surface border border-brand-border text-white focus:outline-none focus:border-brand-orange"
                />
              </div>
              {confirmPassword && !matches && (
                <p className="text-xs text-red-400 mt-1">As senhas não conferem.</p>
              )}
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/40 text-xs text-red-300">
                {error}
              </div>
            )}

            <Button
              type="submit"
              disabled={loading || !strong || !matches}
              className="w-full py-3"
            >
              {loading ? 'Salvando...' : 'Salvar Nova Senha'}
            </Button>
          </form>
        )}
      </Card>
    </div>
  );
}
