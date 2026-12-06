import React, { useEffect, useState } from 'react';
import { Plus, Sparkles, Trash2 } from 'lucide-react';
import {
  aplicarTreinoCustomizado,
  CustomItemInput,
  listarEquipamentos,
} from '../../lib/api';
import { Equipamento, SessaoTreino } from '../../types/database';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';

interface Props {
  open: boolean;
  onClose: () => void;
  sessao: SessaoTreino;
  onSuccess: () => void;
}

export function ModalTreinoCustomizado({
  open,
  onClose,
  sessao,
  onSuccess,
}: Props) {
  const [equipamentos, setEquipamentos] = useState<Equipamento[]>([]);
  const [motivo, setMotivo] = useState('');
  const [itens, setItens] = useState<(CustomItemInput & { nomeEq: string })[]>([]);
  const [salvarNaFicha, setSalvarNaFicha] = useState(false);
  const [novaLetra, setNovaLetra] = useState('D');
  const [novaDesc, setNovaDesc] = useState('Treino Customizado');

  // Campos para adicionar exercício
  const [eqId, setEqId] = useState('');
  const [series, setSeries] = useState(3);
  const [repeticoes, setRepeticoes] = useState('12');
  const [carga, setCarga] = useState(20);
  const [obs, setObs] = useState('');

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setMotivo(sessao.motivo_customizacao ?? '');
    setSalvarNaFicha(false);
    listarEquipamentos().then((list) => {
      const ativos = list.filter((e) => e.ativo);
      setEquipamentos(ativos);
      if (ativos.length > 0) setEqId(ativos[0].id);
    });
    setItens(
      (sessao.itens ?? []).map((i) => ({
        equipamento_id: i.equipamento_id,
        nomeEq: i.equipamento?.nome ?? 'Equipamento',
        series: i.series,
        repeticoes: i.repeticoes,
        carga_utilizada_kg: i.carga_utilizada_kg,
        observacao: i.observacao ?? undefined,
      }))
    );
  }, [open, sessao]);

  function handleAddExercicio() {
    const eq = equipamentos.find((e) => e.id === eqId);
    if (!eq) return;
    setItens((prev) => [
      ...prev,
      {
        equipamento_id: eq.id,
        nomeEq: eq.nome,
        series: Number(series) || 3,
        repeticoes: repeticoes.trim() || '12',
        carga_utilizada_kg: Number(carga) || 0,
        observacao: obs.trim() || undefined,
      },
    ]);
    setObs('');
  }

  function handleLimparTudo() {
    setItens([]);
  }

  async function handleConfirm(e: React.FormEvent) {
    e.preventDefault();
    if (itens.length === 0) {
      setError('Adicione pelo menos 1 exercício para confirmar o treino customizado.');
      return;
    }
    setError(null);
    setSaving(true);
    try {
      await aplicarTreinoCustomizado({
        sessaoId: sessao.id,
        alunoId: sessao.aluno_id,
        motivo: motivo.trim() || 'Treino adaptado na hora',
        itens: itens.map(({ nomeEq: _n, ...rest }) => rest),
        salvarComoNovaDivisao: salvarNaFicha
          ? {
              letra: novaLetra.trim() || 'D',
              descricao: novaDesc.trim() || motivo.trim() || 'Customizado',
            }
          : undefined,
      });
      onSuccess();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao salvar treino customizado');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Montar Treino Customizado (Na Hora)"
      subtitle={`Aluno: ${sessao.aluno?.nome ?? ''} — Substitui os exercícios da sessão atual`}
      maxWidth="2xl"
    >
      <form onSubmit={handleConfirm} className="space-y-5">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
            Motivo da Customização *
          </label>
          <input
            required
            value={motivo}
            onChange={(e) => setMotivo(e.target.value)}
            placeholder="Ex: Dor no ombro, aparelho ocupado, treino metabólico rápido..."
            className="w-full px-3.5 py-3 rounded-xl bg-brand-surface border border-brand-border text-white focus:outline-none focus:border-brand-orange"
          />
        </div>

        {/* Adicionar exercício do catálogo */}
        <div className="p-4 rounded-xl bg-brand-surface border border-brand-border space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">
              Adicionar Equipamento / Exercício
            </span>
            {itens.length > 0 && (
              <button
                type="button"
                onClick={handleLimparTudo}
                className="text-xs text-red-400 hover:text-red-300 font-semibold"
              >
                Limpar lista atual
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
            <select
              value={eqId}
              onChange={(e) => setEqId(e.target.value)}
              className="sm:col-span-5 px-3 py-3 rounded-xl bg-brand-card border border-brand-border text-white text-sm"
            >
              {equipamentos.map((eq) => (
                <option key={eq.id} value={eq.id}>
                  {eq.nome} ({eq.grupo_muscular})
                </option>
              ))}
            </select>
            <input
              type="number"
              min={1}
              value={series}
              onChange={(e) => setSeries(Number(e.target.value))}
              placeholder="Séries"
              className="sm:col-span-2 px-3 py-3 rounded-xl bg-brand-card border border-brand-border text-white text-sm"
            />
            <input
              value={repeticoes}
              onChange={(e) => setRepeticoes(e.target.value)}
              placeholder="Reps"
              className="sm:col-span-2 px-3 py-3 rounded-xl bg-brand-card border border-brand-border text-white text-sm"
            />
            <input
              type="number"
              min={0}
              step="0.5"
              value={carga}
              onChange={(e) => setCarga(Number(e.target.value))}
              placeholder="Kg"
              className="sm:col-span-2 px-3 py-3 rounded-xl bg-brand-card border border-brand-border text-white text-sm"
            />
            <Button
              type="button"
              size="touch"
              onClick={handleAddExercicio}
              className="sm:col-span-1 px-0"
              aria-label="Adicionar"
            >
              <Plus className="w-5 h-5" />
            </Button>
          </div>
        </div>

        {/* Lista montada */}
        <div className="space-y-2 max-h-56 overflow-y-auto">
          {itens.length === 0 ? (
            <p className="text-sm text-zinc-400 text-center py-4">
              Lista vazia. Adicione exercícios acima.
            </p>
          ) : (
            itens.map((item, idx) => (
              <div
                key={`${item.equipamento_id}-${idx}`}
                className="p-3 rounded-xl bg-brand-surface border border-brand-border flex items-center justify-between gap-3"
              >
                <div>
                  <p className="font-semibold text-white text-sm">
                    {idx + 1}. {item.nomeEq}
                  </p>
                  <p className="text-xs text-zinc-400">
                    {item.series} × {item.repeticoes} • {item.carga_utilizada_kg} kg
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setItens((prev) => prev.filter((_, i) => i !== idx))}
                  className="p-2 text-red-400 hover:bg-red-500/15 rounded-lg"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Opção: Avulso vs Salvar na ficha */}
        <div className="p-4 rounded-xl bg-brand-indigo/25 border border-brand-indigo-light/40 space-y-3">
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={salvarNaFicha}
              onChange={(e) => setSalvarNaFicha(e.target.checked)}
              className="w-5 h-5 rounded border-brand-border bg-brand-surface text-brand-orange focus:ring-brand-orange"
            />
            <span className="text-sm font-medium text-white">
              Também salvar como nova divisão na ficha fixa do aluno
            </span>
          </label>

          {salvarNaFicha && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
              <input
                maxLength={2}
                value={novaLetra}
                onChange={(e) => setNovaLetra(e.target.value)}
                placeholder="Letra (ex: D)"
                className="px-3 py-2 rounded-xl bg-brand-surface border border-brand-border text-white text-sm"
              />
              <input
                value={novaDesc}
                onChange={(e) => setNovaDesc(e.target.value)}
                placeholder="Descrição da divisão"
                className="sm:col-span-2 px-3 py-2 rounded-xl bg-brand-surface border border-brand-border text-white text-sm"
              />
            </div>
          )}
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/40 text-xs text-red-300">
            {error}
          </div>
        )}

        <div className="flex flex-col sm:flex-row justify-end gap-2 pt-2">
          <Button type="button" variant="ghost" size="touch" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" variant="indigo" size="touch" disabled={saving}>
            <Sparkles className="w-5 h-5" />
            {saving ? 'Aplicando...' : 'Aplicar Treino na Sessão'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
