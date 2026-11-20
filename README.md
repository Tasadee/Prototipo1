# Portal TMG — Prototipo web (React + Vite)

Primer prototipo del portal web de **Maestranza TMG**, desarrollado para la evaluación del Proyecto de Integración de Ingeniería en Informática (INACAP). Es una SPA en React que reúne en un solo panel la gestión de solicitudes de RRHH, un dashboard con indicadores y el monitoreo de sensores IoT de la maquinaria.

> Prototipo funcional con datos simulados: aún no se conecta a un backend ni a sensores físicos. La versión siguiente del proyecto integra telemetría real con ESP32 y una base de datos en Supabase.

## Funcionalidades

**Módulo RRHH**
- Listado de solicitudes (permisos, vacaciones, cambios de turno) con búsqueda, filtro por estado y paginación.
- Detalle de cada solicitud y acciones de aprobar o rechazar, con diálogo de confirmación y notificaciones (toast).
- Persistencia en `localStorage`.

**Dashboard**
- Gráficos de solicitudes por estado y tipo (Recharts), que se actualizan en vivo cuando cambia RRHH.
- Exportación del dashboard a PDF (jsPDF + html2canvas).

**Monitoreo IoT**
- Simulación de sensores (temperatura, humedad, CO₂ y vibración de motor) con lecturas cada 2 segundos.
- Gráfico en tiempo real del sensor seleccionado y estado en línea / fuera de línea.
- Alarmas por umbral configurable.
- Exportación de lecturas a CSV.

## Tecnologías

React 19 · Vite 7 · Recharts · lucide-react · jsPDF · html2canvas · ESLint

## Cómo ejecutarlo

Requisitos: Node.js 20 o superior.

```bash
git clone https://github.com/Tasadee/Prototipo1.git
cd Prototipo1
npm install
npm run dev
```

Luego abre la URL que muestra la terminal (por defecto `http://localhost:5173`).

Otros comandos:

```bash
npm run build     # compila para producción en dist/
npm run preview   # sirve la compilación localmente
npm run lint      # revisa el código con ESLint
```

## Estructura

```
src/
├── App.jsx                  # Layout y navegación entre módulos
├── components/
│   ├── Header.jsx
│   ├── Sidebar.jsx          # Menú lateral de módulos
│   ├── Dashboard.jsx        # Indicadores y exportación a PDF
│   ├── RRHH.jsx             # Gestión de solicitudes
│   ├── RequestDetail.jsx    # Modal de detalle de solicitud
│   ├── ConfirmDialog.jsx
│   ├── Toast.jsx
│   └── IoT.jsx              # Simulación y monitoreo de sensores
└── index.css
```

## Autor

**Tomás Lancapichún** — Estudiante de Ingeniería en Informática, INACAP Sede Osorno.
[LinkedIn](https://www.linkedin.com/in/tomas-lancapichun-169499451)
