import { disparadores, operators } from "../../../shared/reglas.ts";
import type { ConditionI, RuleI } from "../../../shared/reglas.ts";

interface Props {
  rule: RuleI;
  onChange: (rule: RuleI) => void;
}

export default function Condiciones({ rule, onChange }: Props) {
  if (!rule.trigger) return null;

  const campos = disparadores[rule.trigger];

  function agregarCondicion() {
    const condition: ConditionI = { campo: Object.keys(campos)[0], operator: "Es igual a", value: "" };
    onChange({ ...rule, conditions: [...rule.conditions, condition] });
  }

  function editarCondicion(index: number, condition: ConditionI) {
    onChange({ ...rule, conditions: rule.conditions.map((item, i) => (i === index ? condition : item)) });
  }

  function eliminarCondicion(index: number) {
    onChange({ ...rule, conditions: rule.conditions.filter((_, i) => i !== index) });
  }

  function moverCondicion(index: number, direccion: number) {
    const conditions = [...rule.conditions];
    const destino = index + direccion;
    if (destino < 0 || destino >= conditions.length) return;
    const temp = conditions[index];
    conditions[index] = conditions[destino];
    conditions[destino] = temp;
    onChange({ ...rule, conditions });
  }

  return (
    <div>
      <h2>Condiciones</h2>
      <p>
        Campos disponibles para: <strong>{rule.trigger}</strong>
      </p>
      <label>
        Cumplir condiciones
        <select value={rule.combined ? "Y" : "O"} onChange={(e) => onChange({ ...rule, combined: e.target.value === "Y" })}>
          <option value="Y">Y (todas)</option>
          <option value="O">O (cualquiera)</option>
        </select>
      </label>

      {rule.conditions.length === 0 && <p className="muted">Sin condiciones, la regla se ejecuta cada vez que ocurre el disparador.</p>}

      {rule.conditions.map((condition, index) => (
        <div className="item" key={index}>
          <div className="item-title">
            <strong>Condición {index + 1}</strong>
            <div className="buttons">
              <button type="button" disabled={index === 0} onClick={() => moverCondicion(index, -1)} aria-label={"Subir condición " + (index + 1)}>
                ↑
              </button>
              <button type="button" disabled={index === rule.conditions.length - 1} onClick={() => moverCondicion(index, 1)} aria-label={"Bajar condición " + (index + 1)}>
                ↓
              </button>
              <button type="button" onClick={() => eliminarCondicion(index)}>
                Eliminar
              </button>
            </div>
          </div>
          <div className="condition-fields">
            <label>
              Campo
              <select value={condition.campo} onChange={(e) => editarCondicion(index, { campo: e.target.value, operator: "Es igual a", value: "" })}>
                {Object.keys(campos).map((campo) => (
                  <option key={campo}>{campo}</option>
                ))}
              </select>
            </label>
            <label>
              Operador
              <select value={condition.operator} onChange={(e) => editarCondicion(index, { ...condition, operator: e.target.value })}>
                {operators[campos[condition.campo]].map((operator) => (
                  <option key={operator}>{operator}</option>
                ))}
              </select>
            </label>
            <label>
              Valor
              <input
                required
                type={campos[condition.campo] === "number" ? "number" : "text"}
                step="any"
                value={condition.value}
                onChange={(e) =>
                  editarCondicion(index, {
                    ...condition,
                    value: e.target.value,
                  })
                }
              />
            </label>
          </div>
        </div>
      ))}
      <button type="button" onClick={agregarCondicion}>
        + Agregar condición
      </button>
    </div>
  );
}
