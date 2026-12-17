import { useState } from "react";
import type { FormEvent } from "react";
import { disparadores } from "../../../shared/reglas.ts";
import type { RuleI, SavedRuleI } from "../../../shared/reglas.ts";
import Disparador from "./Disparador";
import Condiciones from "./Condiciones";
import Acciones from "./Acciones";

interface Props {
  regla?: SavedRuleI;
  onClose: () => void;
  onSave: (rule: SavedRuleI) => void;
}

const initialRule: RuleI = {
  nombre: "",
  activa: true,
  trigger: "",
  combined: true,
  conditions: [],
  actions: [],
};

export default function EditorRegla({ regla, onClose, onSave }: Props) {
  const [step, setStep] = useState(1);
  const [rule, setRule] = useState<RuleI>(regla || initialRule);
  const [error, setError] = useState("");
  const [guardando, setGuardando] = useState(false);

  function cambiarRegla(nueva: RuleI) {
    setRule(nueva);
    setError("");
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (step === 1 && !rule.nombre.trim()) {
      setError("El nombre es obligatorio");
      return;
    }
    if (step === 2 && rule.conditions.some((condition) => typeof condition.value === "string" && !condition.value.trim())) {
      setError("Completa todas las condiciones");
      return;
    }
    if (step < 3) {
      setError("");
      setStep(step + 1);
      return;
    }
    if (rule.actions.length === 0) {
      setError("Agrega al menos una acción");
      return;
    }

    // Mientras se escribe, los inputs mantienen texto. Al guardar convierto solo los campos numéricos.
    const campos = rule.trigger ? disparadores[rule.trigger] : {};
    const datos = {
      ...rule,
      conditions: rule.conditions.map((condition) => ({
        ...condition,
        value: campos[condition.campo] === "number" ? Number(condition.value) : condition.value,
      })),
    };

    setGuardando(true);
    setError("");
    try {
      const response = await fetch(regla ? "/api/rules/" + regla.id : "/api/rules", {
        method: regla ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(datos),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.message || "No se pudo guardar la regla");
        if (response.status === 409) setStep(1);
        return;
      }
      onSave(data);
    } catch {
      setError("No se pudo conectar con el servidor");
    } finally {
      setGuardando(false);
    }
  }

  return (
    <section className="panel">
      <h1>{regla ? "Editar regla" : "Crear regla"}</h1>
      <div className="steps">
        {["Disparador", "Condiciones", "Acciones"].map((name, index) => (
          <span key={name} className={step === index + 1 ? "selected" : ""}>
            {index + 1}. {name}
          </span>
        ))}
      </div>
      <form onSubmit={handleSubmit}>
        <fieldset disabled={guardando}>
          {step === 1 && <Disparador rule={rule} onChange={cambiarRegla} />}
          {step === 2 && <Condiciones rule={rule} onChange={cambiarRegla} />}
          {step === 3 && <Acciones rule={rule} onChange={cambiarRegla} />}
        </fieldset>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <div className="form-buttons">
          <button
            type="button"
            disabled={guardando}
            onClick={() => {
              if (step > 1) {
                setStep(step - 1);
                setError("");
              } else if (window.confirm("¿Salir sin guardar los cambios?")) onClose();
            }}
          >
            {step === 1 ? "Cancelar" : "Anterior"}
          </button>
          <button className="primary" disabled={guardando} type="submit">
            {step === 3 ? (guardando ? "Guardando..." : "Guardar regla") : "Siguiente"}
          </button>
        </div>
      </form>
    </section>
  );
}
