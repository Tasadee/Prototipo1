import { useEffect, useState } from "react";

export default function ConfirmDialog({ message, type, onConfirm, onCancel }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const timeout = setTimeout(() => setVisible(true), 10);
    return () => clearTimeout(timeout);
  }, []);

  // Icono y color dinámico
  const getIcon = () => {
    if (type === "Aprobado")
      return <span className="modal-icon icon-success">✔</span>;
    if (type === "Rechazado")
      return <span className="modal-icon icon-danger">✖</span>;
    return <span className="modal-icon icon-warning">⚠️</span>;
  };

  return (
    <div className="modal-backdrop-glass">
      <div className={`modal-modern ${visible ? "modal-show" : ""}`}>

        {getIcon()}

        <h3 className="modal-title">Confirmar acción</h3>
        <p className="modal-text">{message}</p>

        <div className="modal-buttons">
          <button className="btn btn-outline" onClick={onCancel}>Cancelar</button>

          <button className="btn" onClick={onConfirm} style={{ background: "#2563eb" }}>
            Confirmar
          </button>
        </div>
      </div>
    </div>
  );
}
