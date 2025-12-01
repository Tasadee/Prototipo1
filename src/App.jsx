// src/App.jsx
import { useState } from "react";
import RRHH from "./components/RRHH";
import IoT from "./components/IoT";
import Dashboard from "./components/Dashboard";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import "./index.css";

function App() {
  const [view, setView] = useState("inicio");

  const renderContent = () => {
    if (view === "inicio") {
      return (
        <>
          <h1 className="app-content-title">Inicio</h1>
          <p className="app-content-subtitle">
            Bienvenido al portal TMG. Aquí podrás acceder a los módulos principales.
          </p>
        </>
      );
    }

    if (view === "dashboard") return <Dashboard />;
    if (view === "rrhh") return <RRHH />;

    if (view === "iot") return <IoT />;

    if (view === "reportes") {
      return (
        <>
          <h1 className="app-content-title">Reportes y Respaldo</h1>
          <p className="app-content-subtitle">
            Histórico, respaldos automáticos y reportes del sistema.
          </p>
        </>
      );
    }
  };

  return (
    <div className="app-container">
      <Header />

      <div className="app-main">
        <Sidebar view={view} setView={setView} />

        <main className="app-content">
          {renderContent()}
        </main>
      </div>
    </div>
  );
}

export default App;
