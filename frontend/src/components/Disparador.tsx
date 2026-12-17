import { disparadores } from "../../../shared/reglas.ts";
import type { RuleI, TriggerT } from "../../../shared/reglas.ts";

interface Props {
  rule: RuleI;
  onChange: (rule: RuleI) => void;
}

export default function Disparador({ rule, onChange }: Props) {
  function cambiarDisparador(trigger: TriggerT | "") {
    if (trigger === rule.trigger) return;
    if (rule.conditions.length > 0 && !window.confirm("Al cambiar el disparador se eliminarán las condiciones. ¿Continuar?")) {
      return;
    }
    onChange({ ...rule, trigger, conditions: [] });
  }

  return (
    <div>
      <h2>Disparador</h2>
      <label>
        Nombre de la regla
        <input required value={rule.nombre} onChange={(e) => onChange({ ...rule, nombre: e.target.value })} />
      </label>
      <label>
        ¿Qué evento inicia la regla?
        <select required value={rule.trigger} onChange={(e) => cambiarDisparador(e.target.value as TriggerT | "")}>
          <option value="">Selecciona un disparador</option>
          {Object.keys(disparadores).map((trigger) => (
            <option key={trigger}>{trigger}</option>
          ))}
        </select>
      </label>
    </div>
  );
}
