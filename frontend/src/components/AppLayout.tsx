import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import type { Role } from "../types";

type MenuItem = {
  to: string;
  label: string;
  roles?: Role[];
};

const menuItems: MenuItem[] = [
  { to: "/", label: "Início" },
  { to: "/disciplinas", label: "Disciplinas" },
  {
    to: "/minhas-solicitacoes",
    label: "Minhas solicitações",
    roles: ["ALUNO"]
  },
  {
    to: "/solicitacoes",
    label: "Solicitações",
    roles: ["MONITOR"]
  },
  {
    to: "/horarios",
    label: "Meus horários",
    roles: ["MONITOR"]
  },
  {
    to: "/duvidas",
    label: "Dúvidas",
    roles: ["ALUNO", "MONITOR"]
  },
  {
    to: "/usuarios",
    label: "Usuários",
    roles: ["ADMIN", "PROFESSOR"]
  }
];

function roleLabel(role: Role) {
  return {
    ALUNO: "Aluno",
    MONITOR: "Monitor",
    PROFESSOR: "Professor",
    ADMIN: "Administrador"
  }[role];
}

export function AppLayout() {
  const { user, logout } = useAuth();

  if (!user) return null;

  const visibleItems = menuItems.filter(
    (item) => !item.roles || item.roles.includes(user.role)
  );

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <img
            src="/logo-iff.png"
            alt="Instituto Federal Fluminense"
            className="brand-logo"
          />

          <span className="brand-name">StudIFF</span>
        </div>

        <nav className="sidebar-nav">
          {visibleItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <button
          className="logout-button"
          onClick={logout}
        >
          Sair
        </button>
      </aside>

      <div className="app-main">
        <header className="topbar">
          <div>
            <strong>{user.name}</strong>
            <span>{roleLabel(user.role)}</span>
          </div>
        </header>

        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}