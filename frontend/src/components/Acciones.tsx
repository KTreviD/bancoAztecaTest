import type { ActionI, RuleI } from "../../../shared/reglas.ts";

interface Props {
  rule: RuleI;
  onChange: (rule: RuleI) => void;
}

export default function Acciones({ rule, onChange }: Props) {
  function agregarAccion(type: ActionI["type"]) {
    let action: ActionI;
    if (type === "Email") action = { type, email: "", asunto: "", cuerpo: "" };
    else if (type === "SMS") action = { type, telefono: "", mensaje: "" };
    else action = { type, url: "", method: "POST" };

    onChange({ ...rule, actions: [...rule.actions, action] });
  }

  function editarAccion(index: number, action: ActionI) {
    onChange({ ...rule, actions: rule.actions.map((item, i) => (i === index ? action : item)) });
  }

  function eliminarAccion(index: number) {
    onChange({ ...rule, actions: rule.actions.filter((_, i) => i !== index) });
  }

  return (
    <div>
      <h2>Acciones</h2>
      {rule.actions.length === 0 && <p className="muted">Agrega al menos una acción.</p>}
      {rule.actions.map((action, index) => (
        <div className="item" key={index}>
          <div className="item-title">
            <strong>{action.type}</strong>
            <button type="button" onClick={() => eliminarAccion(index)}>
              Eliminar
            </button>
          </div>
          {action.type === "Email" && (
            <>
              <label>
                Destinatario
                <input required type="email" value={action.email} onChange={(e) => editarAccion(index, { ...action, email: e.target.value })} />
              </label>
              <label>
                Asunto
                <input required value={action.asunto} onChange={(e) => editarAccion(index, { ...action, asunto: e.target.value })} />
              </label>
              <label>
                Cuerpo
                <textarea required rows={3} value={action.cuerpo} onChange={(e) => editarAccion(index, { ...action, cuerpo: e.target.value })} />
              </label>
            </>
          )}
          {action.type === "SMS" && (
            <>
              <label>
                Teléfono
                <input required type="tel" pattern="[+]?[0-9]{7,15}" title="7 a 15 dígitos, con + opcional" value={action.telefono} onChange={(e) => editarAccion(index, { ...action, telefono: e.target.value })} />
              </label>
              <label>
                Mensaje
                <textarea required maxLength={160} rows={3} value={action.mensaje} onChange={(e) => editarAccion(index, { ...action, mensaje: e.target.value })} />
              </label>
              <small>{action.mensaje.length}/160 caracteres</small>
            </>
          )}
          {action.type === "Webhook" && (
            <>
              <label>
                URL
                <input required type="url" pattern="https?://.+" title="URL HTTP o HTTPS" value={action.url} onChange={(e) => editarAccion(index, { ...action, url: e.target.value })} />
              </label>
              <label>
                Método
                <select value={action.method} onChange={(e) => editarAccion(index, { ...action, method: e.target.value as "POST" | "PUT" })}>
                  <option>POST</option>
                  <option>PUT</option>
                </select>
              </label>
            </>
          )}
        </div>
      ))}
      <div className="buttons">
        <button type="button" onClick={() => agregarAccion("Email")}>
          + Email
        </button>
        <button type="button" onClick={() => agregarAccion("SMS")}>
          + SMS
        </button>
        <button type="button" onClick={() => agregarAccion("Webhook")}>
          + Webhook
        </button>
      </div>

      <div className="resumen">
        <strong>Resumen</strong>
        <p>
          Cuando ocurra {rule.trigger}
          {rule.conditions.length > 0 && ", si " + rule.conditions.map((condition) => condition.campo + " " + condition.operator.toLowerCase() + " " + condition.value).join(rule.combined ? " y " : " o ")}
          {rule.actions.length > 0 &&
            ", " +
              rule.actions
                .map((action) => {
                  if (action.type === "Email") return "enviar email a " + (action.email || "...");
                  if (action.type === "SMS") return "enviar SMS a " + (action.telefono || "...");
                  return "llamar " + action.method + " " + (action.url || "...");
                })
                .join(", ")}
          .
        </p>
      </div>
    </div>
  );
}
