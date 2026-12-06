import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  Calendar,
  ClipboardList,
  ExternalLink,
  History,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { ModalHistoricoAluno } from '../../components/treinador/ModalHistoricoAluno';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Modal } from '../../components/ui/Modal';
import {
  buscarFichaAtivaAluno,
  calcularProgressoFicha,
  FichaCompleta,
  listarAlunos,
  listarUltimasSessoesPorAluno,
  removerAluno,
  salvarAluno,
} from '../../lib/api';
import { Aluno, AlunoStatus, UltimaSessaoResumo } from '../../types/database';

const emptyForm = {
  nome: '',
  cpf: '',
  telefone: '',
  observacoes_medicas: '',
  status: 'ativo' as AlunoStatus,
};

export function CadastroAlunos() {
  const navigate = useNavigate();
  const [alunos, setAlunos] = useState<Aluno[]>([]);
  const [ultimasSessoes, setUltimasSessoes] = useState<Record<string, UltimaSessaoResumo>>({});
  const [busca, setBusca] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | undefined>();
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  // Modal de visualização rápida da ficha
  const [fichaAluno, setFichaAluno] = useState<Aluno | null>(null);
  const [fichaCompleta, setFichaCompleta] = useState<FichaCompleta | null>(null);
  const [divisaoTabId, setDivisaoTabId] = useState<string>('');
  const [loadingFicha, setLoadingFicha] = useState(false);

  // Modal de histórico completo
  const [historicoAluno, setHistoricoAluno] = useState<Aluno | null>(null);

  async function load() {
    const [listaAlunos, ultimas] = await Promise.all([
      listarAlunos(),
      listarUltimasSessoesPorAluno(),
    ]);
    setAlunos(listaAlunos);
    setUltimasSessoes(ultimas);
  }

  useEffect(() => {
    load();
  }, []);

  function openNew() {
    setEditingId(undefined);
    setForm(emptyForm);
    setModalOpen(true);
  }

  function openEdit(a: Aluno) {
    setEditingId(a.id);
    setForm({
      nome: a.nome,
      cpf: a.cpf ?? '',
      telefone: a.telefone ?? '',
      observacoes_medicas: a.observacoes_medicas ?? '',
      status: a.status,
    });
    setModalOpen(true);
  }

  async function openFichaModal(a: Aluno) {
    setFichaAluno(a);
    setLoadingFicha(true);
    setFichaCompleta(null);
    setDivisaoTabId('');
    try {
      const f = await buscarFichaAtivaAluno(a.id);
      setFichaCompleta(f);
      if (f && f.divisoes.length > 0) {
        setDivisaoTabId(f.divisoes[0].id);
      }
    } finally {
      setLoadingFicha(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await salvarAluno(
        {
          nome: form.nome.trim(),
          cpf: form.cpf.trim() || null,
          telefone: form.telefone.trim() || null,
          observacoes_medicas: form.observacoes_medicas.trim() || null,
          status: form.status,
        },
        editingId
      );
      setModalOpen(false);
      await load();
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Deseja realmente remover este aluno?')) return;
    await removerAluno(id);
    await load();
  }

  const filtrados = alunos.filter(
    (a) =>
      a.nome.toLowerCase().includes(busca.toLowerCase()) ||
      (a.cpf ?? '').includes(busca)
  );

  const divisaoSelecionada = fichaCompleta?.divisoes.find((d) => d.id === divisaoTabId);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Cadastro de Alunos</h1>
          <p className="text-sm text-zinc-400">
            Consulte último treino, visualize a ficha rápida e destaque restrições médicas.
          </p>
        </div>
        <Button onClick={openNew}>
          <Plus className="w-4 h-4" />
          Novo Aluno
        </Button>
      </div>

      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          placeholder="Buscar por nome ou CPF..."
          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-brand-card border border-brand-border text-white placeholder-zinc-500 focus:outline-none focus:border-brand-orange"
        />
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-brand-surface text-zinc-400 text-xs uppercase">
              <tr>
                <th className="px-4 py-3">Nome</th>
                <th className="px-4 py-3">Último Treino</th>
                <th className="px-4 py-3">Observações Médicas</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-border">
              {filtrados.map((a) => {
                const ultima = ultimasSessoes[a.id];
                return (
                  <tr key={a.id} className="hover:bg-brand-elevated/40">
                    <td className="px-4 py-3">
                      <div className="font-semibold text-white">{a.nome}</div>
                      <div className="text-xs text-zinc-400">
                        {a.telefone || 'Sem telefone'}
                        {a.cpf ? ` • ${a.cpf}` : ''}
                      </div>
                    </td>

                    <td className="px-4 py-3">
                      {ultima ? (
                        <div className="flex flex-col items-start gap-1">
                          <Badge color={ultima.is_customizado ? 'indigo' : 'orange'}>
                            {ultima.label}
                          </Badge>
                          <span className="inline-flex items-center gap-1 text-xs text-zinc-400">
                            <Calendar className="w-3 h-3" />
                            {new Date(ultima.data).toLocaleDateString('pt-BR')}
                          </span>
                        </div>
                      ) : (
                        <span className="text-xs text-zinc-500">Sem sessões</span>
                      )}
                    </td>

                    <td className="px-4 py-3 max-w-xs">
                      {a.observacoes_medicas ? (
                        <div className="inline-flex items-start gap-1.5 text-amber-300 bg-amber-500/10 border border-amber-500/30 rounded-lg px-2.5 py-1 text-xs">
                          <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                          <span>{a.observacoes_medicas}</span>
                        </div>
                      ) : (
                        <span className="text-zinc-500 text-xs">Nenhuma restrição</span>
                      )}
                    </td>

                    <td className="px-4 py-3">
                      <Badge
                        color={
                          a.status === 'ativo'
                            ? 'green'
                            : a.status === 'inadimplente'
                            ? 'amber'
                            : 'red'
                        }
                      >
                        {a.status}
                      </Badge>
                    </td>

                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => openFichaModal(a)}
                          title="Visualizar Ficha de Treino"
                        >
                          <ClipboardList className="w-4 h-4 text-brand-orange" />
                          <span className="hidden xl:inline">Ficha</span>
                        </Button>
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => setHistoricoAluno(a)}
                          title="Histórico Completo de Treinos"
                        >
                          <History className="w-4 h-4 text-indigo-300" />
                          <span className="hidden xl:inline">Histórico</span>
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => openEdit(a)}>
                          <Pencil className="w-4 h-4" />
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => handleDelete(a.id)}>
                          <Trash2 className="w-4 h-4 text-red-400" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filtrados.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-zinc-400">
                    Nenhum aluno encontrado.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Modal Visualização Rápida da Ficha */}
      <Modal
        open={Boolean(fichaAluno)}
        onClose={() => setFichaAluno(null)}
        title={`Ficha de ${fichaAluno?.nome ?? ''}`}
        subtitle={
          fichaCompleta?.ficha.objetivo
            ? `Objetivo: ${fichaCompleta.ficha.objetivo}`
            : 'Visualização rápida'
        }
        maxWidth="xl"
      >
        {loadingFicha ? (
          <p className="text-sm text-zinc-400 py-6 text-center">Carregando ficha...</p>
        ) : !fichaCompleta || fichaCompleta.divisoes.length === 0 ? (
          <div className="py-6 text-center space-y-4">
            <p className="text-sm text-zinc-400">
              Este aluno ainda não possui ficha de treino ativa cadastrada.
            </p>
            <Button
              onClick={() => {
                const id = fichaAluno?.id;
                setFichaAluno(null);
                navigate(`/adm/fichas${id ? `?aluno=${id}` : ''}`);
              }}
            >
              <ExternalLink className="w-4 h-4" />
              Criar na Gestão de Fichas
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                {(() => {
                  const prog = calcularProgressoFicha(fichaCompleta.ficha);
                  return (
                    <Badge color={prog.vencida ? 'red' : prog.ultimaSemana ? 'amber' : 'indigo'}>
                      {prog.vencida
                        ? `Semana ${prog.semanaAtual}/${prog.duracaoSemanas} • Renovar`
                        : `Semana ${prog.semanaAtual} de ${prog.duracaoSemanas}`}
                    </Badge>
                  );
                })()}
                {fichaCompleta.divisoes.map((d) => (
                  <button
                    key={d.id}
                    onClick={() => setDivisaoTabId(d.id)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                      d.id === divisaoTabId
                        ? 'bg-brand-orange text-white border-brand-orange'
                        : 'bg-brand-surface text-zinc-300 border-brand-border hover:border-zinc-500'
                    }`}
                  >
                    Treino {d.letra}
                    {d.descricao ? ` • ${d.descricao}` : ''}
                  </button>
                ))}
              </div>

              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  const id = fichaAluno?.id;
                  setFichaAluno(null);
                  navigate(`/adm/fichas${id ? `?aluno=${id}` : ''}`);
                }}
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Editar Ficha
              </Button>
            </div>

            {divisaoSelecionada && (
              <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                {divisaoSelecionada.itens.length === 0 ? (
                  <p className="text-sm text-zinc-400 py-4 text-center">
                    Nenhum exercício nesta divisão.
                  </p>
                ) : (
                  divisaoSelecionada.itens.map((item, idx) => (
                    <div
                      key={item.id}
                      className="p-3 rounded-xl bg-brand-surface border border-brand-border flex items-center justify-between gap-3"
                    >
                      <div>
                        <p className="font-semibold text-white text-sm">
                          {idx + 1}. {item.equipamento?.nome ?? 'Equipamento'}
                        </p>
                        <p className="text-xs text-zinc-400 mt-0.5">
                          {item.series} séries × {item.repeticoes} reps
                          {item.observacao ? ` • ${item.observacao}` : ''}
                        </p>
                      </div>
                      <Badge color="orange">{item.carga_kg} kg</Badge>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Modal Histórico Completo do Aluno */}
      {historicoAluno && (
        <ModalHistoricoAluno
          open={Boolean(historicoAluno)}
          onClose={() => setHistoricoAluno(null)}
          alunoId={historicoAluno.id}
          alunoNome={historicoAluno.nome}
        />
      )}

      {/* Modal Cadastro/Edição de Aluno */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Editar Aluno' : 'Novo Aluno'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
              Nome Completo *
            </label>
            <input
              required
              value={form.nome}
              onChange={(e) => setForm({ ...form, nome: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-brand-surface border border-brand-border text-white focus:outline-none focus:border-brand-orange"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                CPF
              </label>
              <input
                value={form.cpf}
                onChange={(e) => setForm({ ...form, cpf: e.target.value })}
                placeholder="000.000.000-00"
                className="w-full px-3.5 py-2.5 rounded-xl bg-brand-surface border border-brand-border text-white focus:outline-none focus:border-brand-orange"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                Telefone
              </label>
              <input
                value={form.telefone}
                onChange={(e) => setForm({ ...form, telefone: e.target.value })}
                placeholder="(11) 99999-9999"
                className="w-full px-3.5 py-2.5 rounded-xl bg-brand-surface border border-brand-border text-white focus:outline-none focus:border-brand-orange"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
              Status
            </label>
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value as AlunoStatus })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-brand-surface border border-brand-border text-white focus:outline-none focus:border-brand-orange"
            >
              <option value="ativo">Ativo</option>
              <option value="inativo">Inativo</option>
              <option value="inadimplente">Inadimplente</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-amber-300 mb-1.5">
              Observações Médicas / Restrições (Gera alerta para o treinador)
            </label>
            <textarea
              rows={3}
              value={form.observacoes_medicas}
              onChange={(e) => setForm({ ...form, observacoes_medicas: e.target.value })}
              placeholder="Ex: Hérnia de disco lombar, condromalácia..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-brand-surface border border-amber-500/40 text-white placeholder-zinc-500 focus:outline-none focus:border-amber-400"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setModalOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? 'Salvando...' : 'Salvar Aluno'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
