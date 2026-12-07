import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from './components/ui/AppLayout';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { CadastroAlunos } from './pages/adm/CadastroAlunos';
import { CadastroEquipamentos } from './pages/adm/CadastroEquipamentos';
import { CadastroTreinadores } from './pages/adm/CadastroTreinadores';
import { ConfiguracoesGerais } from './pages/adm/ConfiguracoesGerais';
import { DashboardRecepcao } from './pages/adm/DashboardRecepcao';
import { GestaoFichas } from './pages/adm/GestaoFichas';
import { PainelBike } from './pages/adm/PainelBike';
import { RelatoriosAdm } from './pages/adm/RelatoriosAdm';
import { RelatoriosTreinadoresAdm } from './pages/adm/RelatoriosTreinadoresAdm';
import { LandingPage } from './pages/LandingPage';
import { Login } from './pages/Login';
import { PerfilUsuario } from './pages/PerfilUsuario';
import { RedefinirSenha } from './pages/RedefinirSenha';
import { ExecucaoTreino } from './pages/treinador/ExecucaoTreino';
import { PainelTreinador } from './pages/treinador/PainelTreinador';
import { RelatoriosTreinador } from './pages/treinador/RelatoriosTreinador';

function ProtectedRoute({
  children,
  allowedRoles,
}: {
  children: React.ReactNode;
  allowedRoles?: ('admin' | 'recepcao' | 'treinador')[];
}) {
  const { perfil, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-brand-bg flex items-center justify-center text-zinc-400">
        Carregando FitMais...
      </div>
    );
  }

  if (!perfil) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(perfil.role)) {
    return (
      <Navigate
        to={perfil.role === 'treinador' ? '/treinador' : '/adm'}
        replace
      />
    );
  }

  return <AppLayout>{children}</AppLayout>;
}

function HomeRedirect() {
  const { perfil, loading } = useAuth();
  if (loading) return null;
  if (!perfil) return <Navigate to="/login" replace />;
  return <Navigate to={perfil.role === 'treinador' ? '/treinador' : '/adm'} replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/redefinir-senha" element={<RedefinirSenha />} />
          <Route
            path="/perfil"
            element={
              <ProtectedRoute allowedRoles={['admin', 'recepcao', 'treinador']}>
                <PerfilUsuario />
              </ProtectedRoute>
            }
          />

          {/* Rotas ADM / Recepção */}
          <Route
            path="/adm"
            element={
              <ProtectedRoute allowedRoles={['admin', 'recepcao']}>
                <DashboardRecepcao />
              </ProtectedRoute>
            }
          />
          <Route
            path="/adm/alunos"
            element={
              <ProtectedRoute allowedRoles={['admin', 'recepcao']}>
                <CadastroAlunos />
              </ProtectedRoute>
            }
          />
          <Route
            path="/adm/treinadores"
            element={
              <ProtectedRoute allowedRoles={['admin', 'recepcao']}>
                <CadastroTreinadores />
              </ProtectedRoute>
            }
          />
          <Route
            path="/adm/equipamentos"
            element={
              <ProtectedRoute allowedRoles={['admin', 'recepcao']}>
                <CadastroEquipamentos />
              </ProtectedRoute>
            }
          />
          <Route
            path="/adm/fichas"
            element={
              <ProtectedRoute allowedRoles={['admin', 'recepcao']}>
                <GestaoFichas />
              </ProtectedRoute>
            }
          />
          <Route
            path="/adm/bike"
            element={
              <ProtectedRoute allowedRoles={['admin', 'recepcao']}>
                <PainelBike />
              </ProtectedRoute>
            }
          />
          <Route
            path="/adm/configuracoes"
            element={
              <ProtectedRoute allowedRoles={['admin', 'recepcao']}>
                <ConfiguracoesGerais />
              </ProtectedRoute>
            }
          />
          <Route
            path="/adm/relatorios"
            element={
              <ProtectedRoute allowedRoles={['admin', 'recepcao']}>
                <RelatoriosAdm />
              </ProtectedRoute>
            }
          />
          <Route
            path="/adm/relatorios/treinadores"
            element={
              <ProtectedRoute allowedRoles={['admin', 'recepcao']}>
                <RelatoriosTreinadoresAdm />
              </ProtectedRoute>
            }
          />

          {/* Rotas Tablet Treinador */}
          <Route
            path="/treinador"
            element={
              <ProtectedRoute allowedRoles={['treinador']}>
                <PainelTreinador />
              </ProtectedRoute>
            }
          />
          <Route
            path="/treinador/sessao/:id"
            element={
              <ProtectedRoute allowedRoles={['treinador']}>
                <ExecucaoTreino />
              </ProtectedRoute>
            }
          />
          <Route
            path="/treinador/relatorios"
            element={
              <ProtectedRoute allowedRoles={['treinador']}>
                <RelatoriosTreinador />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<HomeRedirect />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
