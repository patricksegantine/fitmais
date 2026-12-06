import React, { useEffect, useState } from 'react';
import { Bike, CalendarOff, CheckCircle2, Clock, Plus, Settings, Trash2 } from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import {
  adicionarFeriado,
  adicionarHorarioBike,
  atualizarCapacidadeBikes,
  atualizarTreinadorHorarioBike,
  listarFeriados,
  listarHorariosAcademia,
  listarHorariosBike,
  listarPerfis,
  obterStatusBike,
  removerFeriado,
  removerHorarioBike,
  salvarHorarioAcademia,
  toggleHorarioBike,
} from '../../lib/api';
import {
  AcademiaFeriado,
  AcademiaHorarioDia,
  BikeHorario,
  Perfil,
} from '../../types/database';

const DIAS_SEMANA = [
  'Domingo',
  'Segunda-feira',
  'Terça-feira',
  'Quarta-feira',
  'Quinta-feira',
  'Sexta-feira',
  'Sábado',
];

type ConfigTab = 'funcionamento' | 'bike' | 'feriados';

export function ConfiguracoesGerais() {
  const [activeTab, setActiveTab] = useState<ConfigTab>('funcionamento');
  const [horariosDia, setHorariosDia] = useState<AcademiaHorarioDia[]>([]);
  const [feriados, setFeriados] = useState<AcademiaFeriado[]>([]);
  const [bikeHorarios, setBikeHorarios] = useState<BikeHorario[]>([]);
  const [treinadores, setTreinadores] = useState<Perfil[]>([]);
  const [capacidadeBikes, setCapacidadeBikes] = useState(15);

  const [novoFeriadoData, setNovoFeriadoData] = useState('');
  const [novoFeriadoDesc, setNovoFeriadoDesc] = useState('');
  const [novoBikeHora, setNovoBikeHora] = useState('08:00');
  const [novoBikeTitulo, setNovoBikeTitulo] = useState('');
  const [novoBikeTreinadorId, setNovoBikeTreinadorId] = useState('');
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function load() {
    const [hDia, fers, bHor, bikeStatus, perfis] = await Promise.all([
      listarHorariosAcademia(),
      listarFeriados(),
      listarHorariosBike(false),
      obterStatusBike(),
      listarPerfis(),
    ]);
    setHorariosDia(hDia);
    setFeriados(fers);
    setBikeHorarios(bHor);
    setCapacidadeBikes(bikeStatus.capacidade);
    setTreinadores(perfis.filter((p) => p.role === 'treinador' && p.ativo));
  }

  useEffect(() => {
    load();
  }, []);

  function flashSaved(msg: string) {
    setSavedMsg(msg);
    setTimeout(() => setSavedMsg(null), 2500);
  }

  async function handleHorarioChange(updated: AcademiaHorarioDia) {
    setHorariosDia((prev) =>
      prev.map((h) => (h.dia_semana === updated.dia_semana ? updated : h))
    );
    await salvarHorarioAcademia(updated);
    flashSaved(`Horário de ${DIAS_SEMANA[updated.dia_semana]} atualizado.`);
  }

  async function handleAddFeriado(e: React.FormEvent) {
    e.preventDefault();
    if (!novoFeriadoData || !novoFeriadoDesc.trim()) return;
    setErrorMsg(null);
    try {
      await adicionarFeriado(novoFeriadoData, novoFeriadoDesc.trim());
      setNovoFeriadoData('');
      setNovoFeriadoDesc('');
      await load();
      flashSaved('Feriado adicionado.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Erro ao adicionar feriado');
    }
  }

  async function handleRemoveFeriado(id: string) {
    await removerFeriado(id);
    await load();
  }

  async function handleSalvarCapacidade(e: React.FormEvent) {
    e.preventDefault();
    await atualizarCapacidadeBikes(capacidadeBikes);
    flashSaved('Capacidade de bikes atualizada.');
  }

  async function handleAddBikeHorario(e: React.FormEvent) {
    e.preventDefault();
    if (!novoBikeHora) return;
    await adicionarHorarioBike(
      novoBikeHora,
      novoBikeTitulo || 'Aula de Bike',
      novoBikeTreinadorId || null
    );
    setNovoBikeTitulo('');
    setNovoBikeTreinadorId('');
    await load();
    flashSaved('Horário de bike adicionado.');
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2.5">
            <Settings className="w-7 h-7 text-brand-orange" />
            Configurações Gerais
          </h1>
          <p className="text-sm text-zinc-400">
            Horários de funcionamento, feriados e grade de aulas de bike.
          </p>
        </div>

        {savedMsg && (
          <Badge color="green">
            <CheckCircle2 className="w-3.5 h-3.5" />
            {savedMsg}
          </Badge>
        )}
      </div>

      {/* Navegação por Abas / Guias */}
      <div className="flex flex-wrap gap-2 border-b border-brand-border pb-3">
        <button
          type="button"
          onClick={() => setActiveTab('funcionamento')}
          className={`px-4 py-2.5 rounded-xl text-sm font-semibold border flex items-center gap-2 transition-colors ${
            activeTab === 'funcionamento'
              ? 'bg-brand-orange text-white border-brand-orange'
              : 'bg-brand-card text-zinc-300 border-brand-border hover:border-zinc-500'
          }`}
        >
          <Clock className="w-4 h-4" />
          Horários de Funcionamento
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('bike')}
          className={`px-4 py-2.5 rounded-xl text-sm font-semibold border flex items-center gap-2 transition-colors ${
            activeTab === 'bike'
              ? 'bg-brand-orange text-white border-brand-orange'
              : 'bg-brand-card text-zinc-300 border-brand-border hover:border-zinc-500'
          }`}
        >
          <Bike className="w-4 h-4" />
          Seções de Bike ({bikeHorarios.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('feriados')}
          className={`px-4 py-2.5 rounded-xl text-sm font-semibold border flex items-center gap-2 transition-colors ${
            activeTab === 'feriados'
              ? 'bg-brand-orange text-white border-brand-orange'
              : 'bg-brand-card text-zinc-300 border-brand-border hover:border-zinc-500'
          }`}
        >
          <CalendarOff className="w-4 h-4" />
          Feriados ({feriados.length})
        </button>
      </div>

      {/* 1. Horário de Funcionamento por Dia da Semana */}
      {activeTab === 'funcionamento' && (
        <Card className="p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Clock className="w-5 h-5 text-brand-orange" />
          <h2 className="text-lg font-bold text-white">Horário de Funcionamento</h2>
        </div>

        <div className="divide-y divide-brand-border">
          {horariosDia.map((h) => (
            <div
              key={h.dia_semana}
              className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-[180px]">
                <input
                  type="checkbox"
                  checked={h.aberto}
                  onChange={(e) =>
                    handleHorarioChange({ ...h, aberto: e.target.checked })
                  }
                  className="w-4 h-4 rounded border-brand-border bg-brand-surface text-brand-orange focus:ring-brand-orange"
                />
                <span className={`font-medium ${h.aberto ? 'text-white' : 'text-zinc-500'}`}>
                  {DIAS_SEMANA[h.dia_semana]}
                </span>
              </div>

              {h.aberto ? (
                <div className="flex items-center gap-2">
                  <input
                    type="time"
                    value={h.hora_abertura}
                    onChange={(e) =>
                      handleHorarioChange({ ...h, hora_abertura: e.target.value })
                    }
                    className="px-3 py-1.5 rounded-xl bg-brand-surface border border-brand-border text-white text-sm"
                  />
                  <span className="text-zinc-400 text-sm">até</span>
                  <input
                    type="time"
                    value={h.hora_fechamento}
                    onChange={(e) =>
                      handleHorarioChange({ ...h, hora_fechamento: e.target.value })
                    }
                    className="px-3 py-1.5 rounded-xl bg-brand-surface border border-brand-border text-white text-sm"
                  />
                </div>
              ) : (
                <Badge color="neutral">Fechado</Badge>
              )}
            </div>
          ))}
        </div>
        </Card>
      )}

      {/* 2. Seções / Horários de Bike */}
      {activeTab === 'bike' && (
        <Card className="p-5 space-y-5">
          <div className="flex items-center gap-2">
            <Bike className="w-5 h-5 text-brand-orange" />
            <h2 className="text-lg font-bold text-white">Seções de Bike</h2>
          </div>

          <form
            onSubmit={handleSalvarCapacidade}
            className="p-3.5 rounded-xl bg-brand-surface border border-brand-border flex items-end gap-3"
          >
            <div className="flex-1">
              <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1">
                Quantidade de Bikes por Aula
              </label>
              <input
                type="number"
                min={1}
                max={100}
                value={capacidadeBikes}
                onChange={(e) => setCapacidadeBikes(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl bg-brand-card border border-brand-border text-white font-bold"
              />
            </div>
            <Button type="submit" variant="secondary">
              Salvar Limite
            </Button>
          </form>

          <form onSubmit={handleAddBikeHorario} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
            <input
              type="time"
              required
              value={novoBikeHora}
              onChange={(e) => setNovoBikeHora(e.target.value)}
              className="sm:col-span-2 px-3 py-2 rounded-xl bg-brand-surface border border-brand-border text-white text-sm"
            />
            <input
              value={novoBikeTitulo}
              onChange={(e) => setNovoBikeTitulo(e.target.value)}
              placeholder="Nome da aula (ex: Bike Noite)"
              className="sm:col-span-4 px-3 py-2 rounded-xl bg-brand-surface border border-brand-border text-white text-sm"
            />
            <select
              value={novoBikeTreinadorId}
              onChange={(e) => setNovoBikeTreinadorId(e.target.value)}
              className="sm:col-span-4 px-3 py-2 rounded-xl bg-brand-surface border border-brand-border text-white text-sm"
            >
              <option value="">Sem treinador definido</option>
              {treinadores.map((t) => (
                <option key={t.id} value={t.id}>
                  Treinador: {t.nome}
                </option>
              ))}
            </select>
            <Button type="submit" className="sm:col-span-2">
              <Plus className="w-4 h-4" />
              Adicionar
            </Button>
          </form>

          <div className="space-y-2">
            {bikeHorarios.map((bh) => (
              <div
                key={bh.id}
                className="p-3 rounded-xl bg-brand-surface border border-brand-border flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3">
                  <Badge color={bh.ativo ? 'orange' : 'neutral'}>{bh.horario}</Badge>
                  <span className={`text-sm font-medium ${bh.ativo ? 'text-white' : 'text-zinc-500 line-through'}`}>
                    {bh.titulo}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={bh.treinador_id ?? ''}
                    onChange={async (e) => {
                      await atualizarTreinadorHorarioBike(bh.id, e.target.value || null);
                      await load();
                      flashSaved('Treinador da seção atualizado.');
                    }}
                    className="px-2.5 py-1.5 rounded-lg bg-brand-card border border-brand-border text-xs text-zinc-200"
                  >
                    <option value="">Sem treinador</option>
                    {treinadores.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.nome}
                      </option>
                    ))}
                  </select>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={async () => {
                      await toggleHorarioBike(bh.id, !bh.ativo);
                      await load();
                    }}
                  >
                    {bh.ativo ? 'Pausar' : 'Ativar'}
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={async () => {
                      await removerHorarioBike(bh.id);
                      await load();
                    }}
                  >
                    <Trash2 className="w-4 h-4 text-red-400" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* 3. Feriados */}
      {activeTab === 'feriados' && (
        <Card className="p-5 space-y-5">
          <div className="flex items-center gap-2">
            <CalendarOff className="w-5 h-5 text-brand-orange" />
            <h2 className="text-lg font-bold text-white">Feriados</h2>
          </div>

          <form onSubmit={handleAddFeriado} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1">
                  Data
                </label>
                <input
                  type="date"
                  required
                  value={novoFeriadoData}
                  onChange={(e) => setNovoFeriadoData(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-brand-surface border border-brand-border text-white text-sm"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1">
                  Descrição
                </label>
                <input
                  required
                  value={novoFeriadoDesc}
                  onChange={(e) => setNovoFeriadoDesc(e.target.value)}
                  placeholder="Ex: Feriado Municipal"
                  className="w-full px-3 py-2 rounded-xl bg-brand-surface border border-brand-border text-white text-sm"
                />
              </div>
            </div>
            {errorMsg && <p className="text-xs text-red-400">{errorMsg}</p>}
            <Button type="submit" className="w-full">
              <Plus className="w-4 h-4" />
              Marcar Feriado
            </Button>
          </form>

          <div className="space-y-2">
            {feriados.length === 0 ? (
              <p className="text-sm text-zinc-400 text-center py-4">
                Nenhum feriado marcado.
              </p>
            ) : (
              feriados.map((f) => (
                <div
                  key={f.id}
                  className="p-3 rounded-xl bg-brand-surface border border-brand-border flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-sm font-semibold text-white">
                      {new Date(`${f.data}T12:00:00`).toLocaleDateString('pt-BR')}
                    </p>
                    <p className="text-xs text-zinc-400">{f.descricao}</p>
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleRemoveFeriado(f.id)}
                  >
                    <Trash2 className="w-4 h-4 text-red-400" />
                  </Button>
                </div>
              ))
            )}
          </div>
        </Card>
      )}
    </div>
  );
}
