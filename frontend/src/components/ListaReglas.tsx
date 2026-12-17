import { useState } from "react";
import type { SavedRuleI } from "../../../shared/reglas.ts";

interface Props {
  rules: SavedRuleI[];
  onEdit: (rule: SavedRuleI) => void;
  onToggle: (rule: SavedRuleI) => Promise<void>;
}

export default function ListaReglas({ rules, onEdit, onToggle }: Props) {
  const [search, setSearch] = useState("");
  const [estado, setEstado] = useState("todas");
  const [cambiando, setCambiando] = useState(false);

  const filtradas = rules.filter((rule) => rule.nombre.toLowerCase().includes(search.toLowerCase()) && (estado === "todas" || rule.activa === (estado === "activas")));

  async function toggle(rule: SavedRuleI) {
    setCambiando(true);
    try {
      await onToggle(rule);
    } finally {
      setCambiando(false);
    }
  }

  return (
    <section className="panel">
      <label>
        Buscar por nombre
        <input type="search" placeholder="Buscar regla" value={search} onChange={(e) => setSearch(e.target.value)} />
      </label>
      <label>
        Estado
        <select value={estado} onChange={(e) => setEstado(e.target.value)}>
          <option value="todas">Todas</option>
          <option value="activas">Activas</option>
          <option value="inactivas">Inactivas</option>
        </select>
      </label>
      {filtradas.length === 0 && <p className="muted">No hay reglas para mostrar.</p>}
      {filtradas.map((rule) => (
        <article className="rule" key={rule.id}>
          <div>
            <h2>{rule.nombre}</h2>
            <p>
              {rule.trigger} · {rule.conditions.length} {rule.conditions.length === 1 ? "condición" : "condiciones"} · {rule.actions.length} {rule.actions.length === 1 ? "acción" : "acciones"}
            </p>
            <span className={rule.activa ? "active" : "inactive"}>{rule.activa ? "Activa" : "Inactiva"}</span>
          </div>
          <div className="buttons">
            <button disabled={cambiando} onClick={() => void toggle(rule)}>
              {rule.activa ? "Desactivar" : "Activar"}
            </button>
            <button disabled={cambiando} onClick={() => onEdit(rule)}>
              Editar
            </button>
          </div>
        </article>
      ))}
    </section>
  );
}
