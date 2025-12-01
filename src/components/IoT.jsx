import { useEffect, useMemo, useState, useRef } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

/**
 * Módulo IoT
 * - Simula sensores que generan lecturas periódicas.
 * - Muestra lista de sensores, estado, última lectura y hora.
 * - Gráfica del sensor seleccionado (últimos N puntos).
 * - Alarmas por umbral configurable.
 * - Exportar lecturas a CSV.
 */

// configuración base
const HISTORY_LENGTH = 30; // número de puntos por sensor a mantener
const SIM_INTERVAL_MS = 2000; // cada cuánto simular (ms)

const nowLabel = () => {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}:${String(d.getSeconds()).padStart(2,"0")}`;
};

const sampleSensors = [
  { id: "S-01", name: "Temp. Sala A", type: "temperatura", unit: "°C", min: 18, max: 30, threshold: 28 },
  { id: "S-02", name: "Humedad Sala A", type: "humedad", unit: "%", min: 30, max: 70, threshold: 75 },
  { id: "S-03", name: "CO2 Sala A", type: "co2", unit: "ppm", min: 350, max: 1200, threshold: 1000 },
  { id: "S-04", name: "Vibración Motor", type: "vibracion", unit: "m/s²", min: 0, max: 5, threshold: 3.5 },
];

function randomBetween(min, max) {
  return Math.round((Math.random() * (max - min) + min) * 100) / 100;
}

export default function IoT() {
  const [sensors, setSensors] = useState(() =>
    sampleSensors.map(s => ({
      ...s,
      online: true,
      history: [], // {ts, label, value}
      last: null,
    }))
  );

  const [selectedId, setSelectedId] = useState(sensors[0]?.id || null);
  const [paused, setPaused] = useState(false);
  const intervalRef = useRef(null);

  // iniciar historiales con algunos puntos
  useEffect(() => {
    setSensors(prev =>
      prev.map(s => {
        const hist = Array.from({ length: 8 }).map(() => {
          const val = randomBetween(s.min, s.max);
          return { ts: Date.now(), label: nowLabel(), value: val };
        });
        return { ...s, history: hist, last: hist[hist.length - 1] };
      })
    );
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // simulador principal (cada SIM_INTERVAL_MS)
  useEffect(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);

    intervalRef.current = setInterval(() => {
      if (paused) return;

      setSensors(prev => prev.map(s => {
        // si sensor offline, ocasionalmente reactivar / dejar offline
        const online = s.online || Math.random() > 0.02; // 2% chance to go offline each tick
        const willBeOnline = Math.random() > 0.01 ? online : !online;

        if (!willBeOnline) {
          return { ...s, online: false };
        }

        // generar nueva lectura (pequeña variación alrededor de último o aleatoria)
        const base = s.last?.value ?? randomBetween(s.min, s.max);
        const jitter = (Math.random() - 0.5) * ( (s.max - s.min) * 0.08 );
        let val = Math.round((base + jitter) * 100) / 100;

        // asegurar dentro de rango con algo de margen
        if (val < s.min - (s.max - s.min) * 0.05) val = s.min + Math.random() * 0.5;
        if (val > s.max + (s.max - s.min) * 0.05) val = s.max - Math.random() * 0.5;

        const entry = { ts: Date.now(), label: nowLabel(), value: val };
        const history = [...(s.history || []), entry].slice(-HISTORY_LENGTH);
        return { ...s, online: true, history, last: entry };
      }));
    }, SIM_INTERVAL_MS);

    return () => clearInterval(intervalRef.current);
  }, [paused]);

  // derived: selected sensor object
  const selectedSensor = useMemo(() => sensors.find(s => s.id === selectedId) || sensors[0], [sensors, selectedId]);

  // alerts: sensores que superan threshold
  const alerts = useMemo(() => {
    return sensors
      .filter(s => s.online && s.last && s.last.value >= (s.threshold ?? Infinity))
      .map(s => ({ id: s.id, name: s.name, value: s.last.value, threshold: s.threshold }));
  }, [sensors]);

  // controls: toggle online/paused per sensor
  const toggleSensorOnline = (id) => {
    setSensors(prev => prev.map(s => s.id === id ? { ...s, online: !s.online } : s));
  };

  const setSensorThreshold = (id, newTh) => {
    setSensors(prev => prev.map(s => s.id === id ? { ...s, threshold: Number(newTh) } : s));
  };

  const resetHistory = (id) => {
    setSensors(prev => prev.map(s => s.id === id ? { ...s, history: [], last: null } : s));
  };

  // export CSV
  const exportSensorCSV = (id) => {
    const s = sensors.find(x => x.id === id);
    if (!s) return;
    const rows = [
      ["ts", "label", "value"]
    ].concat((s.history || []).map(h => [new Date(h.ts).toISOString(), h.label, h.value]));
    const csv = rows.map(r => r.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${s.id}_readings.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <section>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <h1 className="app-content-title">Monitoreo IoT</h1>
          <p className="app-content-subtitle">Estado de sensores en tiempo real y métricas básicas.</p>
        </div>

        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <button className="btn btn-outline" onClick={() => setPaused(p => !p)}>{paused ? "Reanudar simulación" : "Pausar simulación"}</button>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "320px 1fr", gap: 18, marginTop: 18 }}>
        {/* LEFT: lista de sensores */}
        <div>
          <div className="card" style={{ padding: 12 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
              <strong style={{ color: "#cbd5e1" }}>Sensores</strong>
              <div style={{ color: "#94a3b8", fontSize: 13 }}>{sensors.length} activos</div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {sensors.map(s => (
                <div key={s.id} className={`iot-sensor-row ${s.id === selectedId ? "selected" : ""}`} onClick={() => setSelectedId(s.id)}>
                  <div style={{ display: "flex", flexDirection: "column" }}>
                    <div style={{ fontWeight: 700, color: "#e5e7eb" }}>{s.name}</div>
                    <div style={{ fontSize: 12, color: "#9ca3af" }}>{s.id} • {s.type}</div>
                  </div>

                  <div style={{ textAlign: "right", minWidth: 110 }}>
                    <div style={{ fontWeight: 700, color: s.online ? "#34d399" : "#9ca3af" }}>
                      {s.last ? `${s.last.value} ${s.unit}` : "—"}
                    </div>
                    <div style={{ fontSize: 12, color: "#9ca3af" }}>{s.last ? s.last.label : "sin datos"}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Controles por sensor */}
          {selectedSensor && (
            <div className="card" style={{ marginTop: 12, padding: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ fontWeight: 700, color: "#e5e7eb" }}>{selectedSensor.name}</div>
                  <div style={{ fontSize: 12, color: "#9ca3af" }}>{selectedSensor.id} • {selectedSensor.type}</div>
                </div>

                <div style={{ display: "flex", gap: 8 }}>
                  <button className="btn btn-outline" onClick={() => toggleSensorOnline(selectedSensor.id)}>{selectedSensor.online ? "Desactivar" : "Activar"}</button>
                  <button className="btn btn-ghost" onClick={() => resetHistory(selectedSensor.id)}>Limpiar</button>
                </div>
              </div>

              <div style={{ marginTop: 12 }}>
                <label style={{ fontSize: 13, color: "#9ca3af" }}>Umbral de alerta ({selectedSensor.unit})</label>
                <div style={{ display: "flex", gap: 8, marginTop: 6 }}>
                  <input
                    type="number"
                    value={selectedSensor.threshold}
                    onChange={(e) => setSensorThreshold(selectedSensor.id, e.target.value)}
                    style={{ padding: "8px 10px", borderRadius: 8, background: "#071022", color: "#e5e7eb", border: "1px solid #273449", minWidth: 120 }}
                  />
                  <button className="btn" onClick={() => exportSensorCSV(selectedSensor.id)}>Exportar CSV</button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* RIGHT: gráfica + alerts */}
        <div>
          <div className="card" style={{ padding: 12 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <strong style={{ color: "#e5e7eb" }}>{selectedSensor?.name}</strong>
                <div style={{ color: "#9ca3af", fontSize: 13 }}>{selectedSensor?.type} • Últimos {HISTORY_LENGTH} lecturas</div>
              </div>

              <div style={{ textAlign: "right" }}>
                <div style={{ fontWeight: 700, color: selectedSensor?.online ? "#34d399" : "#9ca3af" }}>
                  {selectedSensor?.last ? `${selectedSensor.last.value} ${selectedSensor.unit}` : "—"}
                </div>
                <div style={{ fontSize: 12, color: "#9ca3af" }}>{selectedSensor?.last?.label ?? "sin datos"}</div>
              </div>
            </div>

            <div style={{ height: 320, marginTop: 12 }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={(selectedSensor?.history || []).map((h, i) => ({ ...h, index: i }))}>
                  <CartesianGrid stroke="#0b1220" />
                  <XAxis dataKey="label" tick={{ fill: "#9ca3af" }} />
                  <YAxis tick={{ fill: "#9ca3af" }} />
                  <Tooltip />
                  <Line type="monotone" dataKey="value" stroke="#60a5fa" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Alerts */}
          <div className="card" style={{ marginTop: 12, padding: 12 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <strong style={{ color: "#e5e7eb" }}>Alertas</strong>
              <div style={{ color: "#9ca3af", fontSize: 13 }}>{alerts.length} activas</div>
            </div>

            <div style={{ marginTop: 10, display: "flex", flexDirection: "column", gap: 8 }}>
              {alerts.length === 0 && <div style={{ color: "#9ca3af" }}>No hay alertas activas</div>}
              {alerts.map(a => (
                <div key={a.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 10px", borderRadius: 8, background: "#1b2430" }}>
                  <div>
                    <div style={{ fontWeight: 700, color: "#fee2e2" }}>{a.name}</div>
                    <div style={{ fontSize: 13, color: "#fca5a5" }}>Valor {a.value} — umbral {a.threshold}</div>
                  </div>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button className="btn btn-outline" onClick={() => setSelectedId(a.id)}>Ver</button>
                    <button className="btn btn-danger" onClick={() => {
                      // acción rápida: silenciar bajando el umbral (simulación)
                      setSensorThreshold(a.id, a.threshold * 1.2); // subir umbral 20%
                      alert(`Umbral aumentado temporalmente para ${a.name}`);
                    }}>Silenciar</button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Info adicional */}
          <div style={{ marginTop: 12, color: "#9ca3af", fontSize: 13 }}>
            <div>Intervalo de simulación: {SIM_INTERVAL_MS} ms</div>
            <div>Historial por sensor: {HISTORY_LENGTH} lecturas</div>
          </div>
        </div>
      </div>
    </section>
  );
}
