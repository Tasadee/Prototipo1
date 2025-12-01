export default function RequestDetail({request, onClose, onApprove, onReject}){
    if (!request) return null;

    return (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
            <div className="modal">
                <div className="modal-header">
                    <h3>Detalle solicitud #{request.id}</h3>
                    <button className="btn btn-outline" onClick={onClose}>Cerrar</button>
                </div>
            </div>
            <div className="modal-body">
                <p><strong>Nombre:</strong> {request.nombre}</p>
                <p><strong>Tipo:</strong> {request.tipo}</p>
                <p><strong>Fecha:</strong> {request.fecha}</p>
                <p><strong>Estado:</strong> <span className={`badge badge-${request.estado.toLowerCase()}`}>{request.estadp}</span></p>
                <p><strong>Descripcion:</strong></p>
                <p style={{whiteSpace: "pre-wrap"}}>{request.descripcion}</p>
            </div>

            <div className="modal-footer">
                <button className="btn" onClick={onApprove}>Aprobar</button>
                <button className="btn btn-danger" onClick={onReject}>Rechazar</button>
                <button className="btn btn-outline" onClick={onClose}>Cerrar</button>
            </div>
        </div>
    );
}