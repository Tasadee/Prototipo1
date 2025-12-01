// src/components/Header.jsx
import { LayoutDashboard } from "lucide-react";

export default function Header() {
  return (
    <header className="header-modern">
      <div className="header-left">
        <LayoutDashboard size={24} />
        <div>
          <div className="header-title">Portal TMG</div>
          <div className="header-subtitle">Panel unificado de gestión</div>
        </div>
      </div>

      <div className="header-right">
        <span className="header-user">Admin</span>
        <button className="logout-btn">Cerrar sesión</button>
      </div>
    </header>
  );
}
