import { useEffect, useState } from "react";
import type { SavedRuleI } from "../../shared/reglas.ts";
import EditorRegla from "./components/EditorRegla";
import ListaReglas from "./components/ListaReglas";
import "./App.css";

function App() {
  const [rules, setRules] = useState<SavedRuleI[]>([]);
  const [editor, setEditor] = useState(false);
  const [reglaEditando, setReglaEditando] = useState<SavedRuleI | undefined>();
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/rules")
      .then((response) => {
        if (!response.ok) throw new Error();
        return response.json();
      })
      .then((data) => setRules(data))
      .catch(() => setError("No se pudieron cargar las reglas. Revisa el servidor y recarga la página."))
      .finally(() => setCargando(false));
  }, []);

  function editarRegla(rule?: SavedRuleI) {
    setError("");
    setReglaEditando(rule);
    setEditor(true);
  }

  function guardarRegla(rule: SavedRuleI) {
    setRules((prev) => (prev.some((item) => item.id === rule.id) ? prev.map((item) => (item.id === rule.id ? rule : item)) : [...prev, rule]));
    setEditor(false);
  }

  async function cambiarEstado(rule: SavedRuleI) {
    setError("");
    try {
      const response = await fetch("/api/rules/" + rule.id + "/active", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ activa: !rule.activa }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.message || "Error al cambiar el estado");
        return;
      }
      setRules((prev) => prev.map((item) => (item.id === rule.id ? data : item)));
    } catch {
      setError("No se pudo conectar con el servidor");
    }
  }

  return (
    <main>
      <header>Reglas de notificación</header>
      {editor ? (
        <EditorRegla regla={reglaEditando} onSave={guardarRegla} onClose={() => setEditor(false)} />
      ) : (
        <>
          <div className="heading">
            <h1>Reglas guardadas</h1>
            <button className="primary" disabled={cargando} onClick={() => editarRegla()}>
              Crear regla
            </button>
          </div>
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          {cargando ? <p>Cargando...</p> : <ListaReglas rules={rules} onEdit={editarRegla} onToggle={cambiarEstado} />}
        </>
      )}
    </main>
  );
}

export default App;
