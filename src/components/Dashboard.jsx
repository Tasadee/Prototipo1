// src/components/Dashboard.jsx
import { useEffect, useState, useMemo } from "react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
  LineChart,
  Line,
} from "recharts";

import jsPDF from "jspdf";
import html2canvas from "html2canvas";

const STORAGE_KEY = "tmg_rrhh_requests_v1";

export default function Dashboard() {
  // --- estado de solicitudes ---
  const [requests, setRequests] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch {
      return [];
    }
  });

  // --- listener para actualizaciones desde RRHH ---
  useEffect(() => {
    const handler = (e) => {
      // si el evento trae detalle, usamos eso; si no, recargamos desde storage
      if (e?.detail) {
        setRequests(e.detail);
      } else {
        try {
          setRequests(JSON.parse(localStorage.getItem(STORAGE_KEY)) || []);
        } catch {
          setRequests([]);
        }
      }
    };

    window.addEventListener("tmg:requestsUpdated", handler);
    return () => window.removeEventListener("tmg:requestsUpdated", handler);
  }, []);

  // --- exportar a PDF ---
  const exportPDF = async () => {
    const element = document.getElementById("dashboard-export");
    if (!element) return;

    try {
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        backgroundColor: "#0d1528", // coincide con el theme oscuro
      });

      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

      pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
      pdf.save("dashboard_rrhh.pdf");
    } catch (err) {
      console.error("Error exportando PDF:", err);
      alert("No se pudo exportar el PDF. Revisa la consola.");
    }
  };

  // --- métricas derivadas (memoizadas) ---
  const total = requests.length;
  const aprobados = useMemo(() => requests.filter((r) => r.estado === "Aprobado").length, [requests]);
  const rechazados = useMemo(() => requests.filter((r) => r.estado === "Rechazado").length, [requests]);
  const pendientes = useMemo(() => requests.filter((r) => r.estado === "Pendiente").length, [requests]);

  const estadosData = [
    { name: "Aprobado", value: aprobados },
    { name: "Rechazado", value: rechazados },
    { name: "Pendiente", value: pendientes },
  ];

  const COLORS = ["#22c55e", "#ef4444", "#eab308"];

  // --- datos por tipo ---
  const tiposData = useMemo(() => {
    const map = {};
    requests.forEach((r) => {
      map[r.tipo] = (map[r.tipo] || 0) + 1;
    });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [requests]);

  // --- datos por mes (para gráfica de línea) ---
  const monthData = useMemo(() => {
    const monthNames = ["Ene","Feb","Mar","Abr","May","Jun","Jul","Ago","Sep","Oct","Nov","Dic"];
    const counter = {};
    requests.forEach((r) => {
      const fecha = new Date(r.fecha);
      const mesIdx = isNaN(fecha.getTime()) ? 0 : fecha.getMonth();
      const name = monthNames[mesIdx];
      counter[name] = (counter[name] || 0) + 1;
    });
    return monthNames.map((m) => ({ mes: m, solicitudes: counter[m] || 0 }));
  }, [requests]);

  // --- UI when empty ---
  if (!requests || requests.length === 0) {
    return (
      <section id="dashboard-export">
        <h1 className="app-content-title">Dashboard RRHH</h1>
        <p className="app-content-subtitle">Aún no hay solicitudes cargadas.</p>
        <div style={{ marginTop: 18 }}>
          <button className="btn btn-outline" onClick={exportPDF}>Exportar Dashboard a PDF</button>
        </div>
      </section>
    );
  }

  return (
    <section id="dashboard-export">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
        <div>
          <h1 className="app-content-title">Dashboard RRHH</h1>
          <p className="app-content-subtitle">Resumen visual de solicitudes internas y distribución por estado y tipo.</p>
        </div>

        <div style={{ marginLeft: "auto" }}>
          <button className="btn btn-outline" style={{ marginBottom: 8 }} onClick={exportPDF}>
            Exportar Dashboard a PDF
          </button>
        </div>
      </div>

      {/* METRIC CARDS */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 16, marginTop: 18 }}>
        <div className="metric-card">
          <div className="metric-value">{total}</div>
          <div className="metric-label">Total solicitudes</div>
        </div>

        <div className="metric-card" style={{ borderColor: "#22c55e" }}>
          <div className="metric-value" style={{ color: "#22c55e" }}>{aprobados}</div>
          <div className="metric-label">Aprobadas</div>
        </div>

        <div className="metric-card" style={{ borderColor: "#eab308" }}>
          <div className="metric-value" style={{ color: "#eab308" }}>{pendientes}</div>
          <div className="metric-label">Pendientes</div>
        </div>

        <div className="metric-card" style={{ borderColor: "#ef4444" }}>
          <div className="metric-value" style={{ color: "#ef4444" }}>{rechazados}</div>
          <div className="metric-label">Rechazadas</div>
        </div>
      </div>

      {/* GRÁFICOS */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(380px, 1fr))", gap: 24, marginTop: 28 }}>
        {/* Pie: estados */}
        <div className="chart-card">
          <h3 className="chart-title">Distribución por Estado</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie data={estadosData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label>
                {estadosData.map((entry, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Bar: tipos */}
        <div className="chart-card">
          <h3 className="chart-title">Solicitudes por Tipo</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={tiposData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="value" fill="#3b82f6">
                {tiposData.map((entry, index) => <Cell key={index} fill="#3b82f6" />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Line: por mes */}
        <div className="chart-card">
          <h3 className="chart-title">Solicitudes por Mes</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={monthData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="mes" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="solicitudes" stroke="#a78bfa" strokeWidth={3} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

    </section>
  );
}
