import type { ReactNode } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AppLayout } from "./components/AppLayout";
import { RequireAuth } from "./components/RequireAuth";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { AvailabilityPage } from "./pages/AvailabilityPage";
import { DisciplineDetailPage } from "./pages/DisciplineDetailPage";
import { DisciplinesPage } from "./pages/DisciplinesPage";
import { HomePage } from "./pages/HomePage";
import { LoginPage } from "./pages/LoginPage";
import { MonitorRequestsPage } from "./pages/MonitorRequestsPage";
import { MyRequestsPage } from "./pages/MyRequestsPage";
import { QuestionsPage } from "./pages/QuestionsPage";
import { RegisterPage } from "./pages/RegisterPage";
import { UsersPage } from "./pages/UsersPage";

function RoleRoute({ roles, children }: { roles: string[]; children: ReactNode }) {
  const { user } = useAuth();
  if (!user) return null;
  return roles.includes(user.role) ? children : <Navigate to="/" replace />;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/cadastro" element={<RegisterPage />} />

      <Route element={<RequireAuth />}>
        <Route element={<AppLayout />}>
          <Route index element={<HomePage />} />
          <Route path="disciplinas" element={<DisciplinesPage />} />
          <Route path="disciplinas/:id" element={<DisciplineDetailPage />} />
          <Route path="minhas-solicitacoes" element={<RoleRoute roles={["ALUNO"]}><MyRequestsPage /></RoleRoute>} />
          <Route path="solicitacoes" element={<RoleRoute roles={["MONITOR"]}><MonitorRequestsPage /></RoleRoute>} />
          <Route path="horarios" element={<RoleRoute roles={["MONITOR"]}><AvailabilityPage /></RoleRoute>} />
          <Route path="duvidas" element={<RoleRoute roles={["ALUNO", "MONITOR"]}><QuestionsPage /></RoleRoute>} />
          <Route path="usuarios" element={<RoleRoute roles={["ADMIN", "PROFESSOR"]}><UsersPage /></RoleRoute>} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
