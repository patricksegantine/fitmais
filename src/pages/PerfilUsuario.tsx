import React, { useRef, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  Circle,
  KeyRound,
  Lock,
  Mail,
  Pencil,
  ShieldCheck,
  Trash2,
  User,
} from 'lucide-react';
import { AvatarPerfil } from '../components/ui/AvatarPerfil';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Modal } from '../components/ui/Modal';
import { useAuth } from '../contexts/AuthContext';
import {
  alterarPropriaSenha,
  atualizarNomePerfil,
  confirmarTrocaEmail,
  removerAvatarPerfil,
  solicitarTrocaEmail,
  uploadAvatarPerfil,
} from '../lib/api';
import {
  checkPasswordStrength,
  getPasswordError,
  isStrongPassword,
} from '../lib/passwordPolicy';

export function PerfilUsuario() {
  const { perfil, isDemo, refreshPerfil } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [uploadingFoto, setUploadingFoto] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Modal Nome
  const [modalNomeOpen, setModalNomeOpen] = useState(false);
  const [nome, setNome] = useState('');
  const [savingNome, setSavingNome] = useState(false);
  const [nomeErr, setNomeErr] = useState<string | null>(null);

  // Modal E-mail com token
  const [modalEmailOpen, setModalEmailOpen] = useState(false);
  const [novoEmail, setNovoEmail] = useState('');
  const [emailToken, setEmailToken] = useState('');
  const [aguardandoToken, setAguardandoToken] = useState(false);
  const [demoCodeHint, setDemoCodeHint] = useState<string | null>(null);
  const [emailLoading, setEmailLoading] = useState(false);
  const [emailMsg, setEmailMsg] = useState<string | null>(null);
  const [emailErr, setEmailErr] = useState<string | null>(null);

  // Modal Senha
  const [modalSenhaOpen, setModalSenhaOpen] = useState(false);
  const [novaSenha, setNovaSenha] = useState('');
  const [confirmaSenha, setConfirmaSenha] = useState('');
  const [senhaLoading, setSenhaLoading] = useState(false);
  const [senhaErr, setSenhaErr] = useState<string | null>(null);

  if (!perfil) return null;

  const checks = checkPasswordStrength(novaSenha);
  const strong = isStrongPassword(novaSenha);
  const matches = novaSenha.length > 0 && novaSenha === confirmaSenha;

  function flash(msg: string) {
    setFeedback(msg);
    setTimeout(() => setFeedback(null), 4000);
  }

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !perfil) return;
    setUploadingFoto(true);
    try {
      await uploadAvatarPerfil(perfil.id, file);
      await refreshPerfil();
      flash('Foto de perfil atualizada!');
    } catch (err) {
      flash(err instanceof Error ? err.message : 'Erro ao enviar foto');
    } finally {
      setUploadingFoto(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  }

  async function handleRemoveFoto() {
    if (!perfil) return;
    setUploadingFoto(true);
    try {
      await removerAvatarPerfil(perfil.id);
      await refreshPerfil();
      flash('Foto de perfil removida.');
    } finally {
      setUploadingFoto(false);
    }
  }

  function openModalNome() {
    setNome(perfil?.nome ?? '');
    setNomeErr(null);
    setModalNomeOpen(true);
  }

  async function handleSaveNome(e: React.FormEvent) {
    e.preventDefault();
    if (!perfil) return;
    setNomeErr(null);
    setSavingNome(true);
    try {
      await atualizarNomePerfil(perfil.id, nome);
      await refreshPerfil();
      setModalNomeOpen(false);
      flash('Nome de exibição atualizado!');
    } catch (err) {
      setNomeErr(err instanceof Error ? err.message : 'Erro ao atualizar nome');
    } finally {
      setSavingNome(false);
    }
  }

  function openModalEmail() {
    setNovoEmail('');
    setEmailToken('');
    setAguardandoToken(false);
    setDemoCodeHint(null);
    setEmailMsg(null);
    setEmailErr(null);
    setModalEmailOpen(true);
  }

  async function handleSolicitarEmail(e: React.FormEvent) {
    e.preventDefault();
    if (!perfil) return;
    setEmailErr(null);
    setEmailMsg(null);
    setDemoCodeHint(null);
    setEmailLoading(true);
    try {
      const res = await solicitarTrocaEmail(perfil.id, novoEmail);
      setAguardandoToken(true);
      setEmailMsg(res.message);
      if (res.demoCode) setDemoCodeHint(res.demoCode);
    } catch (err) {
      setEmailErr(err instanceof Error ? err.message : 'Erro ao solicitar troca de e-mail');
    } finally {
      setEmailLoading(false);
    }
  }

  async function handleConfirmarEmail(e: React.FormEvent) {
    e.preventDefault();
    setEmailErr(null);
    setEmailLoading(true);
    try {
      const msg = await confirmarTrocaEmail(emailToken);
      await refreshPerfil();
      setModalEmailOpen(false);
      flash(msg);
    } catch (err) {
      setEmailErr(err instanceof Error ? err.message : 'Erro ao validar token');
    } finally {
      setEmailLoading(false);
    }
  }

  function openModalSenha() {
    setNovaSenha('');
    setConfirmaSenha('');
    setSenhaErr(null);
    setModalSenhaOpen(true);
  }

  async function handleSaveSenha(e: React.FormEvent) {
    e.preventDefault();
    setSenhaErr(null);
    const err = getPasswordError(novaSenha);
    if (err) {
      setSenhaErr(err);
      return;
    }
    if (!matches) {
      setSenhaErr('A confirmação de senha não confere.');
      return;
    }
    setSenhaLoading(true);
    try {
      await alterarPropriaSenha(novaSenha);
      setModalSenhaOpen(false);
      flash(
        isDemo
          ? 'Senha validada com sucesso (simulação Modo Demo).'
          : 'Senha alterada com sucesso!'
      );
    } catch (error) {
      setSenhaErr(error instanceof Error ? error.message : 'Erro ao alterar senha');
    } finally {
      setSenhaLoading(false);
    }
  }

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2.5">
          <User className="w-7 h-7 text-brand-orange" />
          Meu Perfil
        </h1>
        <p className="text-sm text-zinc-400">
          Gerencie sua foto, nome de exibição, e-mail e senha de acesso.
        </p>
      </div>

      {feedback && (
        <div className="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-sm text-emerald-200 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {/* Card Principal de Foto */}
      <Card className="p-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-5">
          <AvatarPerfil nome={perfil.nome} avatarUrl={perfil.avatar_url} size="lg" />
          <div className="space-y-2 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-bold text-white">{perfil.nome}</h2>
              <Badge color="orange">{perfil.role.toUpperCase()}</Badge>
            </div>
            <p className="text-xs text-zinc-400">{perfil.email || 'Sem e-mail cadastrado'}</p>
            <div className="flex flex-wrap gap-2 pt-1">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
                onChange={handleFileChange}
              />
              <Button
                type="button"
                size="sm"
                variant="secondary"
                disabled={uploadingFoto}
                onClick={() => fileInputRef.current?.click()}
              >
                <Camera className="w-4 h-4 text-brand-orange" />
                {uploadingFoto ? 'Enviando...' : 'Alterar Foto'}
              </Button>
              {perfil.avatar_url && (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  disabled={uploadingFoto}
                  onClick={handleRemoveFoto}
                >
                  <Trash2 className="w-4 h-4 text-red-400" />
                  Remover
                </Button>
              )}
            </div>
          </div>
        </div>
      </Card>

      {/* Dados com Botões/Ícones para Abrir Modais Distintas */}
      <Card className="divide-y divide-brand-border">
        {/* Nome de Exibição */}
        <div className="p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-brand-surface border border-brand-border flex items-center justify-center text-brand-orange shrink-0">
              <User className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-xs uppercase tracking-wider text-zinc-400 font-semibold">
                Nome de Exibição
              </p>
              <p className="text-base font-semibold text-white truncate">{perfil.nome}</p>
            </div>
          </div>
          <Button
            type="button"
            size="sm"
            variant="secondary"
            onClick={openModalNome}
            aria-label="Alterar nome de exibição"
          >
            <Pencil className="w-4 h-4 text-brand-orange" />
            Alterar
          </Button>
        </div>

        {/* E-mail */}
        <div className="p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-brand-surface border border-brand-border flex items-center justify-center text-brand-orange shrink-0">
              <Mail className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-xs uppercase tracking-wider text-zinc-400 font-semibold">
                E-mail de Acesso
              </p>
              <p className="text-base font-semibold text-white truncate">
                {perfil.email || 'Não informado'}
              </p>
            </div>
          </div>
          <Button
            type="button"
            size="sm"
            variant="secondary"
            onClick={openModalEmail}
            aria-label="Alterar e-mail"
          >
            <Pencil className="w-4 h-4 text-brand-orange" />
            Alterar
          </Button>
        </div>

        {/* Senha */}
        <div className="p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-brand-surface border border-brand-border flex items-center justify-center text-brand-orange shrink-0">
              <KeyRound className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-xs uppercase tracking-wider text-zinc-400 font-semibold">
                Senha
              </p>
              <p className="text-base font-semibold text-white tracking-widest">••••••••</p>
            </div>
          </div>
          <Button
            type="button"
            size="sm"
            variant="secondary"
            onClick={openModalSenha}
            aria-label="Alterar senha"
          >
            <Pencil className="w-4 h-4 text-brand-orange" />
            Alterar
          </Button>
        </div>
      </Card>

      {/* Modal 1: Alterar Nome de Exibição */}
      <Modal
        open={modalNomeOpen}
        onClose={() => setModalNomeOpen(false)}
        title="Alterar Nome de Exibição"
        maxWidth="md"
      >
        <form onSubmit={handleSaveNome} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
              Nome de Exibição *
            </label>
            <input
              required
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-brand-surface border border-brand-border text-white focus:outline-none focus:border-brand-orange"
            />
          </div>
          {nomeErr && <p className="text-xs text-red-400">{nomeErr}</p>}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setModalNomeOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={savingNome || !nome.trim()}>
              {savingNome ? 'Salvando...' : 'Salvar Nome'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal 2: Alterar E-mail com Token */}
      <Modal
        open={modalEmailOpen}
        onClose={() => setModalEmailOpen(false)}
        title="Alterar E-mail"
        subtitle="Enviaremos um token de 6 dígitos (válido por 15 min) para validar o novo endereço."
        maxWidth="md"
      >
        {!aguardandoToken ? (
          <form onSubmit={handleSolicitarEmail} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                Novo E-mail *
              </label>
              <input
                type="email"
                required
                value={novoEmail}
                onChange={(e) => setNovoEmail(e.target.value)}
                placeholder="novo.email@fitmais.com"
                className="w-full px-3.5 py-2.5 rounded-xl bg-brand-surface border border-brand-border text-white focus:outline-none focus:border-brand-orange"
              />
            </div>
            {emailErr && <p className="text-xs text-red-400">{emailErr}</p>}
            <div className="flex justify-end gap-2">
              <Button type="button" variant="ghost" onClick={() => setModalEmailOpen(false)}>
                Cancelar
              </Button>
              <Button type="submit" disabled={emailLoading}>
                {emailLoading ? 'Enviando token...' : 'Enviar Token'}
              </Button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleConfirmarEmail} className="space-y-4">
            {emailMsg && (
              <p className="text-xs text-emerald-300 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                {emailMsg}
              </p>
            )}
            {demoCodeHint && (
              <div className="p-3 rounded-xl bg-brand-indigo/40 border border-brand-indigo-light/40 text-xs text-indigo-200">
                <strong>Modo Demo:</strong> seu código de verificação é{' '}
                <code className="font-bold text-white text-sm">{demoCodeHint}</code>
              </div>
            )}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                Token de 6 Dígitos (enviado para {novoEmail})
              </label>
              <input
                required
                maxLength={6}
                value={emailToken}
                onChange={(e) => setEmailToken(e.target.value)}
                placeholder="000000"
                className="w-full px-3.5 py-2.5 rounded-xl bg-brand-surface border border-brand-border text-white text-center font-mono text-lg tracking-widest focus:outline-none focus:border-brand-orange"
              />
            </div>
            {emailErr && <p className="text-xs text-red-400">{emailErr}</p>}
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  setAguardandoToken(false);
                  setEmailToken('');
                  setDemoCodeHint(null);
                }}
              >
                Voltar
              </Button>
              <Button type="submit" disabled={emailLoading}>
                <ShieldCheck className="w-4 h-4" />
                {emailLoading ? 'Validando...' : 'Validar e Salvar'}
              </Button>
            </div>
          </form>
        )}
      </Modal>

      {/* Modal 3: Alterar Senha */}
      <Modal
        open={modalSenhaOpen}
        onClose={() => setModalSenhaOpen(false)}
        title="Alterar Senha"
        subtitle="A nova senha deve atender todos os requisitos de segurança."
        maxWidth="md"
      >
        <form onSubmit={handleSaveSenha} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
              Nova Senha
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={novaSenha}
                onChange={(e) => setNovaSenha(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-brand-surface border border-brand-border text-white focus:outline-none focus:border-brand-orange"
              />
            </div>
          </div>

          <div className="p-3 rounded-xl bg-brand-surface border border-brand-border space-y-1">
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
            <input
              type="password"
              required
              value={confirmaSenha}
              onChange={(e) => setConfirmaSenha(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 rounded-xl bg-brand-surface border border-brand-border text-white focus:outline-none focus:border-brand-orange"
            />
          </div>

          {senhaErr && <p className="text-xs text-red-400">{senhaErr}</p>}

          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setModalSenhaOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={senhaLoading || !strong || !matches}>
              {senhaLoading ? 'Atualizando...' : 'Atualizar Senha'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
