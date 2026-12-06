import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ClipboardList, Copy, Plus, Trash2 } from 'lucide-react';
import { MontadorFichaModal } from '../../components/adm/MontadorFichaModal';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import {
  adicionarDivisao,
  adicionarItemFicha,
  buscarFichaAtivaAluno,
  calcularProgressoFicha,
  criarFichaParaAluno,
  FichaCompleta,
  listarAlunos,
  listarEquipamentos,
  removerItemFicha,
} from '../../lib/api';
import { Aluno, Equipamento } from '../../types/database';

export function GestaoFichas() {
  const [searchParams] = useSearchParams();
  const [alunos, setAlunos] = useState<Aluno[]>([]);
  const [equipamentos, setEquipamentos] = useState<Equipamento[]>([]);
  const [alunoId, setAlunoId] = useState('');
  const [ficha, setFicha] = useState<FichaCompleta | null>(null);
  const [divisaoAtivaId, setDivisaoAtivaId] = useState<string>('');

  const [novoObjetivo, setNovoObjetivo] = useState('Hipertrofia');
  const [novaLetra, setNovaLetra] = useState('');
  const [novaDesc, setNovaDesc] = useState('');
  const [showNovaDiv, setShowNovaDiv] = useState(false);
  const [dupModalOpen, setDupModalOpen] = useState(false);

  const [eqId, setEqId] = useState('');
  const [series, setSeries] = useState(3);
  const [repeticoes, setRepeticoes] = useState('12');
  const [carga, setCarga] = useState(20);
  const [obs, setObs] = useState('');

  useEffect(() => {
    const paramAluno = searchParams.get('aluno');
    Promise.all([listarAlunos(), listarEquipamentos()]).then(([als, eqs]) => {
      setAlunos(als);
      setEquipamentos(eqs.filter((e) => e.ativo));
      if (paramAluno && als.some((a) => a.id === paramAluno)) {
        setAlunoId(paramAluno);
      } else if (als.length > 0) {
        setAlunoId(als[0].id);
      }
      if (eqs.length > 0) setEqId(eqs[0].id);
    });
  }, [searchParams]);

  async function loadFicha(id: string) {
    if (!id) return;
    const f = await buscarFichaAtivaAluno(id);
    setFicha(f);
    if (f && f.divisoes.length > 0) {
      setDivisaoAtivaId((prev) =>
        f.divisoes.some((d) => d.id === prev) ? prev : f.divisoes[0].id
      );
    } else {
      setDivisaoAtivaId('');
    }
  }

  useEffect(() => {
    loadFicha(alunoId);
  }, [alunoId]);

  async function handleCriarFicha() {
    if (!alunoId) return;
    await criarFichaParaAluno(alunoId, novoObjetivo || 'Treino Geral');
    await loadFicha(alunoId);
  }

  async function handleAddDivisao(e: React.FormEvent) {
    e.preventDefault();
    if (!ficha || !novaLetra.trim()) return;
    const created = await adicionarDivisao(ficha.ficha.id, novaLetra.trim(), novaDesc.trim());
    setNovaLetra('');
    setNovaDesc('');
    setShowNovaDiv(false);
    await loadFicha(alunoId);
    setDivisaoAtivaId(created.id);
  }

  async function handleAddItem(e: React.FormEvent) {
    e.preventDefault();
    if (!divisaoAtivaId || !eqId) return;
    await adicionarItemFicha(divisaoAtivaId, {
      equipamento_id: eqId,
      series: Number(series) || 3,
      repeticoes: repeticoes.trim() || '12',
      carga_kg: Number(carga) || 0,
      observacao: obs.trim() || null,
    });
    setObs('');
    await loadFicha(alunoId);
  }

  async function handleRemoveItem(itemId: string) {
    await removerItemFicha(itemId);
    await loadFicha(alunoId);
  }

  const divisaoAtual = ficha?.divisoes.find((d) => d.id === divisaoAtivaId);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Gestão de Fichas</h1>
          <p className="text-sm text-zinc-400">
            Monte divisões (A, B, C...) ou duplique fichas de outros alunos.
          </p>
        </div>

        {alunoId && (
          <Button variant="indigo" onClick={() => setDupModalOpen(true)}>
            <Copy className="w-4 h-4" />
            Duplicar de Outro Aluno
          </Button>
        )}
      </div>

      {/* Seletor de Aluno */}
      <Card className="p-4 flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="flex-1">
          <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
            Aluno Selecionado
          </label>
          <select
            value={alunoId}
            onChange={(e) => setAlunoId(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-brand-surface border border-brand-border text-white focus:outline-none focus:border-brand-orange"
          >
            {alunos.map((a) => (
              <option key={a.id} value={a.id}>
                {a.nome}
              </option>
            ))}
          </select>
        </div>

        {ficha && (() => {
          const prog = calcularProgressoFicha(ficha.ficha);
          return (
            <div className="sm:text-right space-y-1">
              <p className="text-xs uppercase tracking-wider text-zinc-400">Objetivo Atual</p>
              <p className="font-semibold text-white">{ficha.ficha.objetivo || '—'}</p>
              <Badge color={prog.vencida ? 'red' : prog.ultimaSemana ? 'amber' : 'indigo'}>
                {prog.vencida
                  ? `Semana ${prog.semanaAtual}/${prog.duracaoSemanas} (Ciclo vencido)`
                  : `Semana ${prog.semanaAtual} de ${prog.duracaoSemanas}`}
              </Badge>
            </div>
          );
        })()}
      </Card>

      {!ficha ? (
        <Card className="p-8 text-center space-y-4">
          <ClipboardList className="w-10 h-10 text-zinc-500 mx-auto" />
          <div>
            <p className="text-white font-semibold">Este aluno ainda não possui ficha ativa</p>
            <p className="text-sm text-zinc-400 mt-1">
              Crie uma ficha nova ou duplique a ficha de outro aluno.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-2 max-w-md mx-auto">
            <input
              value={novoObjetivo}
              onChange={(e) => setNovoObjetivo(e.target.value)}
              placeholder="Objetivo (ex: Hipertrofia)"
              className="w-full px-3.5 py-2.5 rounded-xl bg-brand-surface border border-brand-border text-white"
            />
            <Button onClick={handleCriarFicha} className="w-full sm:w-auto whitespace-nowrap">
              <Plus className="w-4 h-4" />
              Criar Ficha
            </Button>
          </div>
        </Card>
      ) : (
        <div className="space-y-4">
          {/* Abas de Divisões */}
          <div className="flex flex-wrap items-center gap-2">
            {ficha.divisoes.map((d) => (
              <button
                key={d.id}
                onClick={() => setDivisaoAtivaId(d.id)}
                className={`px-4 py-2 rounded-xl text-sm font-semibold border transition-colors ${
                  d.id === divisaoAtivaId
                    ? 'bg-brand-orange text-white border-brand-orange'
                    : 'bg-brand-card text-zinc-300 border-brand-border hover:border-zinc-500'
                }`}
              >
                Treino {d.letra}
                {d.descricao ? ` • ${d.descricao}` : ''}
              </button>
            ))}

            <Button
              size="sm"
              variant="secondary"
              onClick={() => setShowNovaDiv((v) => !v)}
            >
              <Plus className="w-4 h-4" />
              Nova Divisão
            </Button>
          </div>

          {showNovaDiv && (
            <Card highlight="orange" className="p-4">
              <form onSubmit={handleAddDivisao} className="flex flex-col sm:flex-row gap-3">
                <input
                  required
                  maxLength={2}
                  value={novaLetra}
                  onChange={(e) => setNovaLetra(e.target.value)}
                  placeholder="Letra (A, B, C...)"
                  className="sm:w-36 px-3.5 py-2 rounded-xl bg-brand-surface border border-brand-border text-white"
                />
                <input
                  value={novaDesc}
                  onChange={(e) => setNovaDesc(e.target.value)}
                  placeholder="Descrição (ex: Peito e Tríceps)"
                  className="flex-1 px-3.5 py-2 rounded-xl bg-brand-surface border border-brand-border text-white"
                />
                <Button type="submit">Adicionar</Button>
              </form>
            </Card>
          )}

          {divisaoAtual && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Lista de Exercícios da Divisão */}
              <Card className="lg:col-span-2 p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="font-bold text-white text-lg">
                    Treino {divisaoAtual.letra}
                    {divisaoAtual.descricao ? ` — ${divisaoAtual.descricao}` : ''}
                  </h2>
                  <Badge color="orange">{divisaoAtual.itens.length} exercícios</Badge>
                </div>

                {divisaoAtual.itens.length === 0 ? (
                  <p className="text-sm text-zinc-400 py-6 text-center">
                    Nenhum exercício nesta divisão. Adicione ao lado.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {divisaoAtual.itens.map((item, idx) => (
                      <div
                        key={item.id}
                        className="p-3.5 rounded-xl bg-brand-surface border border-brand-border flex items-center justify-between gap-3"
                      >
                        <div>
                          <p className="font-semibold text-white">
                            {idx + 1}. {item.equipamento?.nome ?? 'Equipamento'}
                          </p>
                          <p className="text-xs text-zinc-400 mt-0.5">
                            {item.series} séries × {item.repeticoes} reps • Carga:{' '}
                            <span className="text-brand-orange font-semibold">
                              {item.carga_kg} kg
                            </span>
                            {item.observacao ? ` • ${item.observacao}` : ''}
                          </p>
                        </div>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleRemoveItem(item.id)}
                        >
                          <Trash2 className="w-4 h-4 text-red-400" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </Card>

              {/* Formulário para Adicionar Exercício */}
              <Card className="p-5 h-fit">
                <h3 className="font-bold text-white mb-4">Adicionar Exercício</h3>
                <form onSubmit={handleAddItem} className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1">
                      Equipamento
                    </label>
                    <select
                      value={eqId}
                      onChange={(e) => setEqId(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-brand-surface border border-brand-border text-white text-sm"
                    >
                      {equipamentos.map((eq) => (
                        <option key={eq.id} value={eq.id}>
                          {eq.nome} ({eq.grupo_muscular})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="block text-xs text-zinc-400 mb-1">Séries</label>
                      <input
                        type="number"
                        min={1}
                        value={series}
                        onChange={(e) => setSeries(Number(e.target.value))}
                        className="w-full px-2.5 py-2 rounded-xl bg-brand-surface border border-brand-border text-white text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-zinc-400 mb-1">Reps</label>
                      <input
                        value={repeticoes}
                        onChange={(e) => setRepeticoes(e.target.value)}
                        className="w-full px-2.5 py-2 rounded-xl bg-brand-surface border border-brand-border text-white text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-zinc-400 mb-1">Carga (kg)</label>
                      <input
                        type="number"
                        min={0}
                        step="0.5"
                        value={carga}
                        onChange={(e) => setCarga(Number(e.target.value))}
                        className="w-full px-2.5 py-2 rounded-xl bg-brand-surface border border-brand-border text-white text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs text-zinc-400 mb-1">Observação</label>
                    <input
                      value={obs}
                      onChange={(e) => setObs(e.target.value)}
                      placeholder="Ex: Cadência controlada"
                      className="w-full px-3 py-2 rounded-xl bg-brand-surface border border-brand-border text-white text-sm"
                    />
                  </div>

                  <Button type="submit" className="w-full">
                    <Plus className="w-4 h-4" />
                    Incluir na Divisão {divisaoAtual.letra}
                  </Button>
                </form>
              </Card>
            </div>
          )}
        </div>
      )}

      <MontadorFichaModal
        open={dupModalOpen}
        onClose={() => setDupModalOpen(false)}
        alunos={alunos}
        destinoAlunoId={alunoId}
        onSuccess={() => loadFicha(alunoId)}
      />
    </div>
  );
}
