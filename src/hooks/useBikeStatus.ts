import { useCallback, useEffect, useState } from 'react';
import { obterStatusBike, StatusBike, subscribeRealtime } from '../lib/api';

export function useBikeStatus(dataAula?: string) {
  const [status, setStatus] = useState<StatusBike>({
    capacidade: 15,
    horarios: [],
    reservasAtivas: [],
    feriadoHoje: null,
    funcionamentoHoje: null,
  });
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const data = await obterStatusBike(dataAula);
      setStatus(data);
    } finally {
      setLoading(false);
    }
  }, [dataAula]);

  useEffect(() => {
    refresh();
    return subscribeRealtime(refresh);
  }, [refresh]);

  const ocupadas = status.reservasAtivas.length;
  const totalVagasDia = status.capacidade * Math.max(1, status.horarios.length);
  const disponiveis = Math.max(0, totalVagasDia - ocupadas);
  const lotado = status.horarios.length > 0 && ocupadas >= totalVagasDia;

  return {
    capacidade: status.capacidade,
    horarios: status.horarios,
    reservasAtivas: status.reservasAtivas,
    feriadoHoje: status.feriadoHoje,
    funcionamentoHoje: status.funcionamentoHoje,
    ocupadas,
    totalVagasDia,
    disponiveis,
    lotado,
    loading,
    refresh,
  };
}
