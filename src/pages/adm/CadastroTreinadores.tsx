import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  KeyRound,
  Mail,
  Pencil,
  Plus,
  Power,
  Search,
} from 'lucide-react';
import { AvatarPerfil } from '../../components/ui/AvatarPerfil';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Modal } from '../../components/ui/Modal';
import { useAuth } from '../../contexts/AuthContext';
import {
  adminResetarSenhaUsuario,
  atualizarPerfilAdmin,
  criarUsuarioComEmail,
  listarPerfis,
  toggleTurnoTreinador,
} from '../../lib/api';
import { Perfil, UserRole } from '../../types/database';

export function CadastroTreinadores() {
  const { perfil: currentPerfil } = useAuth();
  const isAdmin = currentPerfil?.role === 'admin';

  const [perfis, setPerfis] = useState<Perfil[]>([]);
  const [busca, setBusca] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  // Modal Novo Usuário
  const [createOpen, setCreateOpen] = useState(false);
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [telefone, setTelefone] = useState('');
  const [role, setRole] = useState<UserRole>('treinador');
  const [submitting, setSubmitting] = useState(false);
  const [createErr, setCreateErr] = useState<string | null>(null);

  // Modal Editar / Resetar Senha
  const [editingPerfil, setEditingPerfil] = useState<Perfil | null>(null);
  const [editNome, setEditNome] = useState('');
  const [editTelefone, setEditTelefone] = useState('');
  const [editRole, setEditRole] = useState<UserRole>('treinador');
  const [editAtivo, setEditAtivo] = useState(true);
  const [editSaving, setEditSaving] = useState(false);
  const [resetSending, setResetSending] = useState(false);
  const [editErr, setEditErr] = useState<string | null>(null);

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

  async function handleToggleTurno(p: Perfil, e: React.MouseEvent) {
    e.stopPropagation();
    await toggleTurnoTreinador(p.id, !p.em_turno);
    await load();
  }

  function openEdit(p: Perfil) {
    setEditingPerfil(p);
    setEditNome(p.nome);
    setEditTelefone(p.telefone ?? '');
    setEditRole(p.role);
    setEditAtivo(p.ativo);
    setEditErr(null);
  }

  async function handleSaveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editingPerfil) return;
    setEditErr(null);
    setEditSaving(true);
    try {
      await atualizarPerfilAdmin(editingPerfil.id, {
        nome: editNome.trim(),
        telefone: editTelefone.trim() || null,
        role: editRole,
        ativo: editAtivo,
      });
      setEditingPerfil(null);
      await load();
      flash('Dados atualizados com sucesso!');
    } catch (err) {
      setEditErr(err instanceof Error ? err.message : 'Erro ao atualizar dados');
    } finally {
      setEditSaving(false);
    }
  }

  async function handleAdminReset() {
    if (!editingPerfil) return;
    setEditErr(null);
    setResetSending(true);
    try {
      const msg = await adminResetarSenhaUsuario(editingPerfil.id);
      setEditingPerfil(null);
      flash(msg);
    } catch (err) {
      setEditErr(err instanceof Error ? err.message : 'Erro ao enviar reset de senha');
    } finally {
      setResetSending(false);
    }
  }

  async function handleCreateUser(e: React.FormEvent) {
    e.preventDefault();
    setCreateErr(null);
    setSubmitting(true);
    try {
      const res = await criarUsuarioComEmail({ nome, email, telefone, role });
      setNome('');
      setEmail('');
      setTelefone('');
      setRole('treinador');
      setCreateOpen(false);
      await load();
      flash(res.message);
    } catch (err) {
      setCreateErr(err instanceof Error ? err.message : 'Erro ao criar usuário');
    } finally {
      setSubmitting(false);
    }
  }

  const filtrados = perfis.filter(
    (p) =>
      p.nome.toLowerCase().includes(busca.toLowerCase()) ||
      (p.email ?? '').toLowerCase().includes(busca.toLowerCase()) ||
      (p.telefone ?? '').includes(busca)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Treinadores &amp; Equipe</h1>
          <p className="text-sm text-zinc-400">
            Controle de turno no salão, edição de dados e envio de redefinição de senha.
          </p>
        </div>

        {isAdmin && (
          <Button onClick={() => setCreateOpen(true)}>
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

      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          placeholder="Buscar por nome, e-mail ou telefone..."
          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-brand-card border border-brand-border text-white placeholder-zinc-500 focus:outline-none focus:border-brand-orange"
        />
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-brand-surface text-zinc-400 text-xs uppercase">
              <tr>
                <th className="px-4 py-3">Nome</th>
                <th className="px-4 py-3">Telefone</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Turno</th>
                <th className="px-4 py-3 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-border">
              {filtrados.map((p) => (
                <tr
                  key={p.id}
                  onClick={() => openEdit(p)}
                  className="hover:bg-brand-elevated/40 cursor-pointer transition-colors"
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <AvatarPerfil nome={p.nome} avatarUrl={p.avatar_url} size="sm" />
                      <div>
                        <div className="font-semibold text-white">{p.nome}</div>
                        <div className="text-xs text-zinc-400">
                          {p.role.toUpperCase()}
                          {p.email ? ` • ${p.email}` : ''}
                        </div>
                      </div>
                    </div>
                  </td>

                  <td className="px-4 py-3 text-zinc-300">
                    {p.telefone || <span className="text-zinc-500">—</span>}
                  </td>

                  <td className="px-4 py-3">
                    <Badge color={p.ativo ? 'green' : 'red'}>
                      {p.ativo ? 'Ativo' : 'Inativo'}
                    </Badge>
                  </td>

                  <td className="px-4 py-3">
                    {p.role === 'treinador' ? (
                      <div className="flex items-center gap-2">
                        <Badge color={p.em_turno ? 'orange' : 'neutral'}>
                          {p.em_turno ? 'Em Turno' : 'Fora de Turno'}
                        </Badge>
                        <Button
                          size="sm"
                          variant={p.em_turno ? 'secondary' : 'primary'}
                          onClick={(e) => handleToggleTurno(p, e)}
                        >
                          <Power className="w-3.5 h-3.5" />
                          {p.em_turno ? 'Encerrar Turno' : 'Iniciar Turno'}
                        </Button>
                      </div>
                    ) : (
                      <span className="text-xs text-zinc-500">N/A</span>
                    )}
                  </td>

                  <td className="px-4 py-3 text-right">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={(e) => {
                        e.stopPropagation();
                        openEdit(p);
                      }}
                      title="Editar dados e resetar senha"
                    >
                      <Pencil className="w-4 h-4" />
                    </Button>
                  </td>
                </tr>
              ))}
              {filtrados.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-zinc-400">
                    Nenhum membro encontrado.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Modal Editar Treinador / Usuário + Resetar Senha */}
      <Modal
        open={Boolean(editingPerfil)}
        onClose={() => setEditingPerfil(null)}
        title={`Editar: ${editingPerfil?.nome ?? ''}`}
        subtitle={editingPerfil?.email || undefined}
        maxWidth="md"
      >
        <form onSubmit={handleSaveEdit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
              Nome Completo *
            </label>
            <input
              required
              value={editNome}
              onChange={(e) => setEditNome(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-brand-surface border border-brand-border text-white focus:outline-none focus:border-brand-orange"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
              Telefone
            </label>
            <input
              value={editTelefone}
              onChange={(e) => setEditTelefone(e.target.value)}
              placeholder="(11) 99999-9999"
              className="w-full px-3.5 py-2.5 rounded-xl bg-brand-surface border border-brand-border text-white focus:outline-none focus:border-brand-orange"
            />
          </div>

          {isAdmin && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                  Perfil
                </label>
                <select
                  value={editRole}
                  onChange={(e) => setEditRole(e.target.value as UserRole)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-brand-surface border border-brand-border text-white focus:outline-none focus:border-brand-orange"
                >
                  <option value="treinador">Treinador</option>
                  <option value="recepcao">Recepção</option>
                  <option value="admin">Administrador</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                  Status
                </label>
                <select
                  value={editAtivo ? 'ativo' : 'inativo'}
                  onChange={(e) => setEditAtivo(e.target.value === 'ativo')}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-brand-surface border border-brand-border text-white focus:outline-none focus:border-brand-orange"
                >
                  <option value="ativo">Ativo</option>
                  <option value="inativo">Inativo</option>
                </select>
              </div>
            </div>
          )}

          {isAdmin && (
            <div className="p-3.5 rounded-xl bg-brand-surface border border-brand-border flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-zinc-300">
                  Segurança / Acesso
                </p>
                <p className="text-xs text-zinc-400">
                  Envia link de redefinição de senha (15 min) para o e-mail.
                </p>
              </div>
              <Button
                type="button"
                size="sm"
                variant="secondary"
                disabled={resetSending}
                onClick={handleAdminReset}
              >
                <KeyRound className="w-3.5 h-3.5 text-brand-orange" />
                {resetSending ? 'Enviando...' : 'Resetar Senha'}
              </Button>
            </div>
          )}

          {editErr && (
            <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/40 text-xs text-red-300">
              {editErr}
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setEditingPerfil(null)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={editSaving || !isAdmin}>
              {editSaving ? 'Salvando...' : 'Salvar Alterações'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal Novo Usuário / Treinador */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
                Telefone
              </label>
              <input
                value={telefone}
                onChange={(e) => setTelefone(e.target.value)}
                placeholder="(11) 99999-9999"
                className="w-full px-3.5 py-2.5 rounded-xl bg-brand-surface border border-brand-border text-white focus:outline-none focus:border-brand-orange"
              />
            </div>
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

          {createErr && (
            <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/40 text-xs text-red-300">
              {createErr}
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setCreateOpen(false)}>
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
