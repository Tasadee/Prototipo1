// src/components/RRHH.jsx
import { useState, useMemo, useEffect } from "react";
import RequestDetail from "./RequestDetail";
import Toast from "./Toast";
import ConfirmDialog from "./ConfirmDialog";

const sampleRequests = [
  { id: 1, nombre: "María Pérez", tipo: "Permiso médico", estado: "Pendiente", fecha: "2025-11-20", descripcion: "Permiso por 2 días por cita médica." },
  { id: 2, nombre: "Luis Gómez", tipo: "Vacaciones", estado: "Aprobado", fecha: "2025-12-10", descripcion: "Vacaciones anuales - 5 días." },
  { id: 3, nombre: "Ana Torres", tipo: "Permiso personal", estado: "Pendiente", fecha: "2025-11-28", descripcion: "Permiso de medio día por trámite bancario." },
  { id: 4, nombre: "Carlos Ruiz", tipo: "Cambio de turno", estado: "Rechazado", fecha: "2025-11-22", descripcion: "Solicita cambio de turno por motivos personales." },
  { id: 5, nombre: "Valentina Díaz", tipo: "Vacaciones", estado: "Pendiente", fecha: "2025-12-02", descripcion: "Vacaciones 3 días." },
  { id: 6, nombre: "Diego Morales", tipo: "Permiso médico", estado: "Pendiente", fecha: "2025-11-30", descripcion: "Permiso por examen." },
];

export default function RRHH({ initial = sampleRequests }) {
  const STORAGE_KEY = "tmg_rrhh_requests_v1";

  const [requests, setRequests] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : initial;
    } catch {
      return initial;
    }
  });

  // Confirm dialog
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogMessage, setDialogMessage] = useState("");
  const [pendingAction, setPendingAction] = useState(null);

  // UI states
  const [selected, setSelected] = useState(null);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All");
  const [page, setPage] = useState(1);
  const perPage = 10;

  // Toast
  const [toastMessage, setToastMessage] = useState("");
  const [toastType, setToastType] = useState("success");

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(requests));
      // Notify other windows/components via custom event
      window.dispatchEvent(new CustomEvent("tmg:requestsUpdated", { detail: requests }));
    } catch (e) {
      console.error("Error guardado en localStorage", e);
    }
  }, [requests]);

  // Filtro + búsqueda
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return requests.filter(r => {
      if (filter !== "All" && r.estado !== filter) return false;
      if (!q) return true;
      return (
        r.nombre.toLowerCase().includes(q) ||
        r.tipo.toLowerCase().includes(q) ||
        String(r.id) === q
      );
    });
  }, [requests, query, filter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const paginated = filtered.slice((page - 1) * perPage, page * perPage);

  // Toast helper
  const showToast = (msg, type = "success") => {
    setToastMessage(msg);
    setToastType(type);
    setTimeout(() => setToastMessage(""), 2200);
  };

  // Abre confirm dialog antes de ejecutar acción
  const setStatus = (id, newStatus) => {
    const req = requests.find(r => r.id === id);
    const nombre = req ? req.nombre : "";

    const msg =
      newStatus === "Aprobado"
        ? `¿Deseas APROBAR la solicitud de ${nombre}?`
        : newStatus === "Rechazado"
        ? `¿Deseas RECHAZAR la solicitud de ${nombre}?`
        : `¿Marcar como PENDIENTE la solicitud de ${nombre}?`;

    setDialogMessage(msg);
    setPendingAction({ id, newStatus });
    setDialogOpen(true);
  };

  const confirmAction = () => {
    if (!pendingAction) return;
    const { id, newStatus } = pendingAction;

    setRequests(prev =>
      prev.map(r => (r.id === id ? { ...r, estado: newStatus } : r))
    );

    showToast(
      newStatus === "Aprobado"
        ? `Solicitud #${id} aprobada`
        : newStatus === "Rechazado"
        ? `Solicitud #${id} rechazada`
        : `Solicitud #${id} marcada como pendiente`,
      newStatus === "Aprobado" ? "success" : newStatus === "Rechazado" ? "error" : "pending"
    );

    setDialogOpen(false);
    setPendingAction(null);
  };

  const cancelAction = () => {
    setDialogOpen(false);
    setPendingAction(null);
  };

  // Handlers UI
  const handleSearchChange = (e) => {
    setQuery(e.target.value);
    setPage(1);
  };

  const handleFilterChange = (e) => {
    setFilter(e.target.value);
    setPage(1);
  };

  const clearFilters = () => {
    setQuery("");
    setFilter("All");
    setPage(1);
  };

  // Badge helper (clase)
  const badgeClass = (estado) => {
    if (estado === "Aprobado") return "badge badge-aprobado";
    if (estado === "Rechazado") return "badge badge-rechazado";
    return "badge badge-pendiente";
  };

  return (
    <section className="rrhh-page">
      <div className="rrhh-header">
        <div>
          <h1 className="app-content-title">RRHH</h1>
          <p className="app-content-subtitle">Listado de solicitudes internas — gestión y control.</p>
        </div>
        <div className="rrhh-stats">
          <div className="rrhh-stat">Total: <strong>{requests.length}</strong></div>
          <div className="rrhh-actions">
            <button className="btn btn-outline" onClick={clearFilters}>Limpiar</button>
          </div>
        </div>
      </div>

      <div className="rrhh-card card">
        {/* Filtros y búsqueda */}
        <div className="rrhh-controls">
          <input
            className="input-search"
            placeholder="Buscar por nombre, tipo o id..."
            value={query}
            onChange={handleSearchChange}
          />

          <select className="select-filter" value={filter} onChange={handleFilterChange}>
            <option value="All">Todos</option>
            <option value="Pendiente">Pendiente</option>
            <option value="Aprobado">Aprobado</option>
            <option value="Rechazado">Rechazado</option>
          </select>
        </div>

        {/* Tabla */}
        <div className="table-wrapper">
          <table className="rrhh-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Nombre</th>
                <th>Tipo</th>
                <th>Fecha</th>
                <th>Estado</th>
                <th style={{ minWidth: 220 }}>Acciones</th>
              </tr>
            </thead>

            <tbody>
              {paginated.map(r => (
                <tr key={r.id}>
                  <td>{r.id}</td>
                  <td>{r.nombre}</td>
                  <td>{r.tipo}</td>
                  <td>{r.fecha}</td>
                  <td><span className={badgeClass(r.estado)}>{r.estado}</span></td>
                  <td>
                    <button className="btn btn-ghost" onClick={() => setSelected(r)}>Ver</button>
                    <button className="btn btn-outline" onClick={() => setStatus(r.id, "Aprobado")} disabled={r.estado === "Aprobado"}>Aprobar</button>
                    <button className="btn btn-danger" onClick={() => setStatus(r.id, "Rechazado")} disabled={r.estado === "Rechazado"}>Rechazar</button>
                    <button className="btn btn-outline" onClick={() => setStatus(r.id, "Pendiente")} disabled={r.estado === "Pendiente"}>Pendiente</button>
                  </td>
                </tr>
              ))}

              {paginated.length === 0 && (
                <tr>
                  <td colSpan={6} style={{ padding: 18, color: "#9ca3af" }}>No hay resultados.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Paginación */}
        <div className="rrhh-pagination">
          <button className="btn btn-outline" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>Anterior</button>
          <div className="page-info">Página {page} / {totalPages}</div>
          <button className="btn btn-outline" onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}>Siguiente</button>
        </div>
      </div>

      {/* Detalle modal */}
      {selected && (
        <RequestDetail
          request={selected}
          onClose={() => setSelected(null)}
          onApprove={() => { setStatus(selected.id, "Aprobado"); setSelected(null); }}
          onReject={() => { setStatus(selected.id, "Rechazado"); setSelected(null); }}
        />
      )}

      {/* Toast */}
      {toastMessage && <Toast message={toastMessage} type={toastType} />}

      {/* Confirm dialog */}
      {dialogOpen && (
        <ConfirmDialog
          message={dialogMessage}
          onConfirm={confirmAction}
          onCancel={cancelAction}
        />
      )}
    </section>
  );
}
