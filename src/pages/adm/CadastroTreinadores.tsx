import React, { useEffect, useState } from 'react';
import { CheckCircle2, KeyRound, Mail, Plus, Power, Shield, UserCheck } from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Modal } from '../../components/ui/Modal';
import { useAuth } from '../../contexts/AuthContext';
import {
  adminResetarSenhaUsuario,
  criarUsuarioComEmail,
  listarPerfis,
  toggleAtivoPerfil,
  toggleTurnoTreinador,
} from '../../lib/api';
import { Perfil, UserRole } from '../../types/database';

export function CadastroTreinadores() {
  const { perfil: currentPerfil } = useAuth();
  const isAdmin = currentPerfil?.role === 'admin';

  const [perfis, setPerfis] = useState<Perfil[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<UserRole>('treinador');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  async function load() {
    setPerfis(await listarPerfis());
  }

  useEffect(() => {
    load();
  }, []);

  function flash(msg: string) {
    setFeedback(msg);
    setTimeout(() => setFeedback(null), 5000);
  }

  async function handleToggleTurno(p: Perfil) {
    await toggleTurnoTreinador(p.id, !p.em_turno);
    await load();
  }

  async function handleToggleAtivo(p: Perfil) {
    await toggleAtivoPerfil(p.id, !p.ativo);
    await load();
  }

  async function handleCreateUser(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await criarUsuarioComEmail({ nome, email, role });
      setNome('');
      setEmail('');
      setRole('treinador');
      setModalOpen(false);
      await load();
      flash(res.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao criar usuário');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleAdminReset(p: Perfil) {
    try {
      const msg = await adminResetarSenhaUsuario(p.id);
      flash(msg);
    } catch (err) {
      flash(err instanceof Error ? err.message : 'Erro ao enviar reset de senha');
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Equipe, Treinadores &amp; Acessos</h1>
          <p className="text-sm text-zinc-400">
            Controle turnos de salão, cadastre usuários (com e-mail de boas-vindas) e envie links de redefinição de senha.
          </p>
        </div>

        {isAdmin && (
          <Button onClick={() => setModalOpen(true)}>
            <Plus className="w-4 h-4" />
            Novo Usuário / Treinador
          </Button>
        )}
      </div>

      {feedback && (
        <div className="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-sm text-emerald-200 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {perfis.map((p) => (
          <Card
            key={p.id}
            highlight={p.role === 'treinador' && p.em_turno && p.ativo ? 'orange' : 'none'}
            className="p-5 flex flex-col justify-between gap-4"
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-brand-indigo/60 text-indigo-200 flex items-center justify-center shrink-0">
                    {p.role === 'admin' ? (
                      <Shield className="w-5 h-5 text-brand-orange" />
                    ) : (
                      <UserCheck className="w-5 h-5" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-bold text-white truncate">{p.nome}</h3>
                    <p className="text-xs text-zinc-400 uppercase">{p.role}</p>
                  </div>
                </div>

                {p.role === 'treinador' ? (
                  <Badge color={p.em_turno ? 'green' : 'neutral'}>
                    {p.em_turno ? 'Em Turno' : 'Fora de Turno'}
                  </Badge>
                ) : (
                  <Badge color={p.ativo ? 'indigo' : 'red'}>
                    {p.ativo ? 'Ativo' : 'Inativo'}
                  </Badge>
                )}
              </div>

              {p.email && (
                <div className="flex items-center gap-1.5 text-xs text-zinc-400 truncate">
                  <Mail className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{p.email}</span>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-brand-border">
              {p.role === 'treinador' && (
                <Button
                  variant={p.em_turno ? 'secondary' : 'primary'}
                  size="sm"
                  className="flex-1"
                  onClick={() => handleToggleTurno(p)}
                >
                  <Power className="w-3.5 h-3.5" />
                  {p.em_turno ? 'Encerrar Turno' : 'Iniciar Turno'}
                </Button>
              )}

              {isAdmin && (
                <>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => handleAdminReset(p)}
                    title="Enviar link de redefinição de senha por e-mail"
                  >
                    <KeyRound className="w-3.5 h-3.5 text-brand-orange" />
                    Resetar Senha
                  </Button>
                  {p.id !== currentPerfil?.id && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleToggleAtivo(p)}
                    >
                      {p.ativo ? 'Desativar' : 'Reativar'}
                    </Button>
                  )}
                </>
              )}
            </div>
          </Card>
        ))}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Cadastrar Novo Usuário"
        subtitle="Um e-mail com link válido por 15 minutos será enviado para definição da senha forte."
        maxWidth="md"
      >
        <form onSubmit={handleCreateUser} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
              Nome Completo *
            </label>
            <input
              required
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Ex: Juliana Martins"
              className="w-full px-3.5 py-2.5 rounded-xl bg-brand-surface border border-brand-border text-white focus:outline-none focus:border-brand-orange"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
              E-mail de Acesso *
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="juliana@fitmais.com"
              className="w-full px-3.5 py-2.5 rounded-xl bg-brand-surface border border-brand-border text-white focus:outline-none focus:border-brand-orange"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
              Perfil de Acesso
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as UserRole)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-brand-surface border border-brand-border text-white focus:outline-none focus:border-brand-orange"
            >
              <option value="treinador">Treinador (Tablet)</option>
              <option value="recepcao">Recepção (Desktop)</option>
              <option value="admin">Administrador (Acesso Total)</option>
            </select>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/40 text-xs text-red-300">
              {error}
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setModalOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={submitting}>
              <Mail className="w-4 h-4" />
              {submitting ? 'Cadastrando...' : 'Cadastrar e Enviar E-mail'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
