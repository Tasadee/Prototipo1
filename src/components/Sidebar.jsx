// src/components/Sidebar.jsx
import { Home, Users, Gauge, FileChartColumn, Zap } from "lucide-react";

export default function Sidebar({ view, setView }) {
  const items = [
    { id: "inicio", label: "Inicio", icon: <Home size={20} /> },
    { id: "dashboard", label: "Dashboard", icon: <Gauge size={20} /> },
    { id: "rrhh", label: "RRHH", icon: <Users size={20} /> },
    { id: "iot", label: "Monitoreo IoT", icon: <Zap size={20} /> }, // <-- agregado
    { id: "reportes", label: "Reportes", icon: <FileChartColumn size={20} /> },
  ];

  return (
    <aside className="sidebar-modern">
      <div className="sidebar-title">Módulos</div>

      <div className="sidebar-card-container">
        {items.map((item) => {
          const active = view === item.id;

          return (
            <div
              key={item.id}
              className={`sidebar-card ${active ? "active" : ""}`}
              onClick={() => setView(item.id)}
            >
              <div className="sidebar-card-icon">{item.icon}</div>
              <div className="sidebar-card-label">{item.label}</div>
            </div>
          );
        })}
      </div>
    </aside>
  );
}
