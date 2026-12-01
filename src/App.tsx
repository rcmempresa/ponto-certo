import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { AppLayout } from "@/components/layout/AppLayout";
import Auth from "./pages/Auth";
import ResetPassword from "./pages/ResetPassword";
import Dashboard from "./pages/Dashboard";
import Ferias from "./pages/Ferias";
import Faltas from "./pages/Faltas";
import BaixasMedicas from "./pages/BaixasMedicas";
import HorasExtra from "./pages/HorasExtra";
import FolgasTrabalhadas from "./pages/FolgasTrabalhadas";
import Documentos from "./pages/Documentos";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminEquipa from "./pages/admin/AdminEquipa";
import AdminPonto from "./pages/admin/AdminPonto";
import AdminAprovacoes from "./pages/admin/AdminAprovacoes";
import AdminAvisos from './pages/admin/AdminAvisos';
import AdminDocumentos from "./pages/admin/AdminDocumentos";
import AdminHorasExtra from "./pages/admin/AdminHorasExtra";
import AdminFolgasTrabalhadas from "./pages/admin/AdminFolgasTrabalhadas";
import AdminFerias from "./pages/admin/AdminFerias";
import AdminTarefas from "./pages/admin/AdminTarefas";
import AdminRelatorios from "./pages/admin/AdminRelatorios";
import AdminAtividade from "./pages/admin/AdminAtividade";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route
              element={
                <ProtectedRoute>
                  <AppLayout />
                </ProtectedRoute>
              }
            >
              {/* User Routes */}
              <Route path="/tarefas" element={<AdminTarefas />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/ferias" element={<Ferias />} />
              <Route path="/faltas" element={<Faltas />} />
              <Route path="/baixas" element={<BaixasMedicas />} />
              <Route path="/horas-extra" element={<HorasExtra />} />
              <Route path="/folgas-trabalhadas" element={<FolgasTrabalhadas />} />
              <Route path="/documentos" element={<Documentos />} />
              
              {/* Admin Routes */}
              <Route path="/admin/tarefas" element={<ProtectedRoute requireAdmin adminPage="/admin/tarefas"><AdminTarefas /></ProtectedRoute>} />
              <Route
                path="/admin"
                element={
                  <ProtectedRoute requireAdmin adminPage="/admin">
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/equipa"
                element={
                  <ProtectedRoute requireAdmin>
                    <AdminEquipa />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/ponto"
                element={
                  <ProtectedRoute requireAdmin>
                    <AdminPonto />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/aprovacoes"
                element={
                  <ProtectedRoute requireAdmin>
                    <AdminAprovacoes />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/avisos"
                element={
                  <ProtectedRoute requireAdmin adminPage="/admin/avisos">
                    <AdminAvisos />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/documentos"
                element={
                  <ProtectedRoute requireAdmin adminPage="/admin/documentos">
                    <AdminDocumentos />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/horas-extra"
                element={
                  <ProtectedRoute requireAdmin>
                    <AdminHorasExtra />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/folgas-trabalhadas"
                element={
                  <ProtectedRoute requireAdmin adminPage="/admin/folgas-trabalhadas">
                    <AdminFolgasTrabalhadas />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/ferias"
                element={
                  <ProtectedRoute requireAdmin adminPage="/admin/ferias">
                    <AdminFerias />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/relatorios"
                element={
                  <ProtectedRoute requireAdmin adminPage="/admin/relatorios">
                    <AdminRelatorios />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/atividade"
                element={
                  <ProtectedRoute requireAdmin adminPage="/admin/atividade">
                    <AdminAtividade />
                  </ProtectedRoute>
                }
              />
            </Route>
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
