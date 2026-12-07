import React, { useRef, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  Circle,
  KeyRound,
  Lock,
  Mail,
  ShieldCheck,
  Trash2,
  User,
} from 'lucide-react';
import { AvatarPerfil } from '../components/ui/AvatarPerfil';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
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

  // Nome e Avatar
  const [nome, setNome] = useState(perfil?.nome ?? '');
  const [savingNome, setSavingNome] = useState(false);
  const [uploadingFoto, setUploadingFoto] = useState(false);
  const [nomeMsg, setNomeMsg] = useState<string | null>(null);

  // Troca de e-mail com token
  const [novoEmail, setNovoEmail] = useState('');
  const [emailToken, setEmailToken] = useState('');
  const [aguardandoToken, setAguardandoToken] = useState(false);
  const [demoCodeHint, setDemoCodeHint] = useState<string | null>(null);
  const [emailLoading, setEmailLoading] = useState(false);
  const [emailMsg, setEmailMsg] = useState<string | null>(null);
  const [emailErr, setEmailErr] = useState<string | null>(null);

  // Alteração de senha
  const [novaSenha, setNovaSenha] = useState('');
  const [confirmaSenha, setConfirmaSenha] = useState('');
  const [senhaLoading, setSenhaLoading] = useState(false);
  const [senhaMsg, setSenhaMsg] = useState<string | null>(null);
  const [senhaErr, setSenhaErr] = useState<string | null>(null);

  if (!perfil) return null;

  const checks = checkPasswordStrength(novaSenha);
  const strong = isStrongPassword(novaSenha);
  const matches = novaSenha.length > 0 && novaSenha === confirmaSenha;

  async function handleSaveNome(e: React.FormEvent) {
    e.preventDefault();
    if (!perfil) return;
    setSavingNome(true);
    setNomeMsg(null);
    try {
      await atualizarNomePerfil(perfil.id, nome);
      await refreshPerfil();
      setNomeMsg('Nome de exibição atualizado!');
    } finally {
      setSavingNome(false);
    }
  }

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !perfil) return;
    setUploadingFoto(true);
    setNomeMsg(null);
    try {
      await uploadAvatarPerfil(perfil.id, file);
      await refreshPerfil();
      setNomeMsg('Foto de perfil atualizada!');
    } catch (err) {
      setNomeMsg(err instanceof Error ? err.message : 'Erro ao enviar foto');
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
      setNomeMsg('Foto removida.');
    } finally {
      setUploadingFoto(false);
    }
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
      setEmailMsg(msg);
      setAguardandoToken(false);
      setNovoEmail('');
      setEmailToken('');
      setDemoCodeHint(null);
    } catch (err) {
      setEmailErr(err instanceof Error ? err.message : 'Erro ao validar token');
    } finally {
      setEmailLoading(false);
    }
  }

  async function handleSaveSenha(e: React.FormEvent) {
    e.preventDefault();
    setSenhaErr(null);
    setSenhaMsg(null);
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
      setNovaSenha('');
      setConfirmaSenha('');
      setSenhaMsg(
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
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2.5">
          <User className="w-7 h-7 text-brand-orange" />
          Meu Perfil
        </h1>
        <p className="text-sm text-zinc-400">
          Gerencie sua foto, nome de exibição, e-mail (com verificação por token) e senha.
        </p>
      </div>

      {/* Card 1: Foto e Nome de Exibição */}
      <Card className="p-6 space-y-6">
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

        <form onSubmit={handleSaveNome} className="pt-4 border-t border-brand-border space-y-3">
          <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400">
            Nome de Exibição
          </label>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              required
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              className="flex-1 px-3.5 py-2.5 rounded-xl bg-brand-surface border border-brand-border text-white focus:outline-none focus:border-brand-orange"
            />
            <Button type="submit" disabled={savingNome || !nome.trim()}>
              {savingNome ? 'Salvando...' : 'Salvar Nome'}
            </Button>
          </div>
          {nomeMsg && (
            <p className="text-xs text-emerald-300 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              {nomeMsg}
            </p>
          )}
        </form>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Card 2: Alterar E-mail com Token */}
        <Card className="p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Mail className="w-5 h-5 text-brand-orange" />
            <h2 className="text-lg font-bold text-white">Alterar E-mail</h2>
          </div>
          <p className="text-xs text-zinc-400">
            E-mail atual: <strong className="text-zinc-200">{perfil.email || '—'}</strong>.
            Enviaremos um token de 6 dígitos (válido por 15 min) para validar o novo endereço.
          </p>

          {!aguardandoToken ? (
            <form onSubmit={handleSolicitarEmail} className="space-y-3">
              <div>
                <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1">
                  Novo E-mail
                </label>
                <input
                  type="email"
                  required
                  value={novoEmail}
                  onChange={(e) => setNovoEmail(e.target.value)}
                  placeholder="novo.email@fitmais.com"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-brand-surface border border-brand-border text-white text-sm focus:outline-none focus:border-brand-orange"
                />
              </div>
              <Button type="submit" disabled={emailLoading} className="w-full">
                {emailLoading ? 'Enviando token...' : 'Enviar Token de Verificação'}
              </Button>
            </form>
          ) : (
            <form onSubmit={handleConfirmarEmail} className="space-y-3">
              {demoCodeHint && (
                <div className="p-3 rounded-xl bg-brand-indigo/40 border border-brand-indigo-light/40 text-xs text-indigo-200">
                  <strong>Modo Demo:</strong> seu código de verificação é{' '}
                  <code className="font-bold text-white text-sm">{demoCodeHint}</code>
                </div>
              )}
              <div>
                <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1">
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
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => {
                    setAguardandoToken(false);
                    setEmailToken('');
                    setDemoCodeHint(null);
                  }}
                >
                  Cancelar
                </Button>
                <Button type="submit" disabled={emailLoading} className="flex-1">
                  <ShieldCheck className="w-4 h-4" />
                  {emailLoading ? 'Validando...' : 'Validar e Alterar E-mail'}
                </Button>
              </div>
            </form>
          )}

          {emailMsg && (
            <p className="text-xs text-emerald-300 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              {emailMsg}
            </p>
          )}
          {emailErr && <p className="text-xs text-red-400">{emailErr}</p>}
        </Card>

        {/* Card 3: Alterar Senha */}
        <Card className="p-6 space-y-4">
          <div className="flex items-center gap-2">
            <KeyRound className="w-5 h-5 text-brand-orange" />
            <h2 className="text-lg font-bold text-white">Alterar Senha</h2>
          </div>

          <form onSubmit={handleSaveSenha} className="space-y-3">
            <div>
              <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1">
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
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-brand-surface border border-brand-border text-white text-sm focus:outline-none focus:border-brand-orange"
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
              <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1">
                Confirmar Nova Senha
              </label>
              <input
                type="password"
                required
                value={confirmaSenha}
                onChange={(e) => setConfirmaSenha(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 rounded-xl bg-brand-surface border border-brand-border text-white text-sm focus:outline-none focus:border-brand-orange"
              />
            </div>

            {senhaMsg && (
              <p className="text-xs text-emerald-300 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                {senhaMsg}
              </p>
            )}
            {senhaErr && <p className="text-xs text-red-400">{senhaErr}</p>}

            <Button
              type="submit"
              disabled={senhaLoading || !strong || !matches}
              className="w-full"
            >
              {senhaLoading ? 'Atualizando...' : 'Atualizar Senha'}
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
