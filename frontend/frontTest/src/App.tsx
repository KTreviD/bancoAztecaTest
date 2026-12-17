import { useState } from "react";
import "./App.css";

interface TriggersI {
  CLIENTE_CREADO: "Cliente creado";
  PAGO_RECIBIDO: "Pago recibido";
  TICKET_SIN_RESPUESTA: "Ticket sin respuesta";
}
const triggers: TriggersI = {
  CLIENTE_CREADO: "Cliente creado",
  PAGO_RECIBIDO: "Pago recibido",
  TICKET_SIN_RESPUESTA: "Ticket sin respuesta",
};

const actions = {
  Email: "Email",
  Webhook: "Webhook",
  SMS: "SMS",
};

const operators = {
  string: {
    contiene: "Contiene",
    es_igual_a: "Es igual a",
  },
  number: {
    es_igual_a: "Es igual a",
    mayor: "Mayor que",
    menor: "  Menor que",
  },
};

interface DisparadorI {
  cliente: {
    disparador: "Cliente creado";
    campos: {
      pais: string;
      plan: string;
    };
  };
  pago: {
    disparador: "Pago recibido";
    campos: {
      monto: number;
      moneda: string;
    };
  };
  ticket: {
    disparador: "Ticket sin respuesta";
    campos: {
      horas_sin_respuesta: number;
      prioridad: string;
    };
  };
}

// type CampoTextoT = "es igual a" | "contiene";
// type CampoNumericoT = "es igual a" | "mayor que" | "menor que";

interface StepI {
  index: number;
  trigger: string;
  campoType: string;
  operator: string;
  value: string | number;
  combined: boolean;
  conditions: Array<ConditionI>;
  campo: string;
  action: string;
  webhookMethod: boolean;
  email: string;
  asunto: string;
  cuerpo: string;
}

interface ConditionI {
  trigger: string;
  value: string | number;
  operator: string;
}

function App() {
  const initialStep: StepI = {
    index: 0,
    trigger: "",
    campoType: "",
    operator: "",
    campo: "",
    value: 0,
    combined: false,
    conditions: [],
    action: "",
    webhookMethod: false,
    email: "",
    asunto: "",
    cuerpo: "",
  };

  const [rules, setRules] = useState<StepI[]>([]); // const data = apiGetRules()
  const [step, setStep] = useState(initialStep);

  const disparador: DisparadorI = {
    cliente: {
      disparador: "Cliente creado",
      campos: {
        pais: "",
        plan: "",
      },
    },
    pago: {
      disparador: "Pago recibido",
      campos: {
        monto: 0,
        moneda: "",
      },
    },
    ticket: {
      disparador: "Ticket sin respuesta",
      campos: {
        horas_sin_respuesta: 0,
        prioridad: "",
      },
    },
  };

  const handleModalState = (state: StepI) => {
    setStep(state);
  };

  const handleAddRule = (newRule: StepI) => {
    setRules((rules) => [...rules, newRule]); // Llamada al backend
    setStep(initialStep);
  };

  const handleAddCondition = (condition: ConditionI) => {
    setStep((step) => {
      return { ...step, conditions: [...step.conditions, condition], operator: initialStep.operator, value: initialStep.value };
    });
  };

  return (
    <>
      <section id="center">
        <div>
          {step.index === 0 && (
            <>
              <button className="buttonCrear" onClick={() => handleModalState({ ...step, index: 1 })}>
                Crear regla
              </button>

              <div>
                Reglas guardadas
                {rules.map((rule, i) => {
                  const conditions = rule.conditions.map((condition) => {
                    return `${condition.trigger} ${condition.operator} ${condition.value}`;
                  });

                  return (
                    <div>
                      {i + 1} - Condiciones: {conditions.join(rule.combined ? " y " : " o ")} <h3>Acción - {rule.action}</h3> <h4>Email</h4> {rule.email} <h4>Asunto</h4>
                      {rule.asunto} <h4>Cuerpo</h4> {rule.cuerpo}
                    </div>
                  );
                })}
              </div>
            </>
          )}
          {step.index !== 0 && <button onClick={() => handleModalState({ ...step, index: step.index - 1 })}>{`<-`}</button>}
          {step.index !== 0 && (
            <div id="modal">
              {step.index === 1 && (
                <div>
                  <button onClick={() => handleModalState({ ...step, index: 2, trigger: disparador.cliente.disparador })}>{disparador.cliente.disparador}</button>
                  <button onClick={() => handleModalState({ ...step, index: 2, trigger: disparador.pago.disparador })}>{disparador.pago.disparador}</button>
                  <button onClick={() => handleModalState({ ...step, index: 2, trigger: disparador.ticket.disparador })}>{disparador.ticket.disparador}</button>
                </div>
              )}
              {step.index === 2 && (
                <div id="social">
                  {step.trigger === triggers.CLIENTE_CREADO && (
                    <div>
                      Campo
                      <button style={{ background: step.campo === "Pais" ? "red" : "" }} onClick={() => handleModalState({ ...step, campoType: "string", campo: "Pais" })}>
                        Pais
                      </button>
                      <button style={{ background: step.campo === "Plan" ? "red" : "" }} onClick={() => handleModalState({ ...step, campoType: "string", campo: "Plan" })}>
                        Plan
                      </button>
                    </div>
                  )}
                  {step.trigger === triggers.PAGO_RECIBIDO && (
                    <div>
                      Campo
                      <button style={{ background: step.campo === "Monto" ? "red" : "" }} onClick={() => handleModalState({ ...step, campoType: "number", campo: "Monto" })}>
                        Monto
                      </button>
                      <button style={{ background: step.campo === "Moneda" ? "red" : "" }} onClick={() => handleModalState({ ...step, campoType: "string", campo: "Moneda" })}>
                        Moneda
                      </button>
                    </div>
                  )}
                  {step.trigger === triggers.TICKET_SIN_RESPUESTA && (
                    <div>
                      Campo
                      <button style={{ background: step.campo === "Horas" ? "red" : "" }} onClick={() => handleModalState({ ...step, campoType: "number", campo: "Horas" })}>
                        Horas sin respuesta
                      </button>
                      <button style={{ background: step.campo === "Prioridad" ? "red" : "" }} onClick={() => handleModalState({ ...step, campoType: "string", campo: "Prioridad" })}>
                        Prioridad
                      </button>
                    </div>
                  )}
                  {step.campoType === "string" && (
                    <div>
                      Operador
                      <button style={{ background: step.operator === operators.string.es_igual_a ? "red" : "" }} onClick={() => handleModalState({ ...step, operator: operators.string.es_igual_a })}>
                        Es igual a
                      </button>
                      <button style={{ background: step.operator === operators.string.contiene ? "red" : "" }} onClick={() => handleModalState({ ...step, operator: operators.string.contiene })}>
                        Contiene
                      </button>
                    </div>
                  )}
                  {step.campoType === "number" && (
                    <div>
                      Operador
                      <button style={{ background: step.operator === operators.number.es_igual_a ? "red" : "" }} onClick={() => handleModalState({ ...step, operator: operators.number.es_igual_a })}>
                        Es igual a
                      </button>
                      <button style={{ background: step.operator === operators.number.mayor ? "red" : "" }} onClick={() => handleModalState({ ...step, operator: operators.number.mayor })}>
                        Mayor que
                      </button>
                      <button style={{ background: step.operator === operators.number.menor ? "red" : "" }} onClick={() => handleModalState({ ...step, operator: operators.number.menor })}>
                        Menor que
                      </button>
                    </div>
                  )}
                  {step.campoType === "string" && step.operator !== "" && (
                    <>
                      Valor<input value={step.value} onChange={(e) => handleModalState({ ...step, value: e.target.value })} type="text"></input>
                    </>
                  )}
                  {step.campoType === "number" && step.operator !== "" && (
                    <>
                      Valor<input value={step.value} onChange={(e) => handleModalState({ ...step, value: e.target.value })} type="number"></input>
                    </>
                  )}
                  {step.campoType !== "" && step.value !== 0 && step.operator !== "" && (
                    <>
                      <button
                        onClick={() => {
                          handleAddCondition({ trigger: step.trigger, operator: step.operator, value: step.value });
                        }}
                      >
                        Crear condicion
                      </button>
                    </>
                  )}
                  {step.conditions.length > 0 && (
                    <>
                      <h3>Condiciones de la regla</h3>
                      {step.conditions.map((condition) => {
                        return (
                          <div>
                            {condition.trigger} {condition.operator} {condition.value}
                          </div>
                        );
                      })}
                    </>
                  )}
                  {step.conditions.length > 0 && (
                    <>
                      <h3>Combinadas las condiciones?</h3>
                      <button style={{ background: step.combined ? "red" : "" }} onClick={() => handleModalState({ ...step, combined: true })}>
                        Y
                      </button>
                      <button style={{ background: step.combined === false ? "red" : "" }} onClick={() => handleModalState({ ...step, combined: false })}>
                        O
                      </button>
                      <h2>Crear Accion</h2>
                      <button style={{ background: step.action === actions.Email ? "red" : "" }} onClick={() => handleModalState({ ...step, action: actions.Email })}>
                        Email
                      </button>
                      <button style={{ background: step.action === actions.SMS ? "red" : "" }} onClick={() => handleModalState({ ...step, action: actions.SMS })}>
                        SMS
                      </button>
                      <button style={{ background: step.action === actions.Webhook ? "red" : "" }} onClick={() => handleModalState({ ...step, action: actions.Webhook })}>
                        Webhook
                      </button>
                      <section id="spacer"></section>
                      {step.action === actions.Email && (
                        <>
                          <input type="text" placeholder="Email" onChange={(e) => handleModalState({ ...step, email: e.target.value })}></input>
                          <input type="text" placeholder="Asunto" onChange={(e) => handleModalState({ ...step, asunto: e.target.value })}></input>
                          <input type="text" placeholder="Cuerpo" onChange={(e) => handleModalState({ ...step, cuerpo: e.target.value })}></input>
                          <section id="spacer"></section>
                          <button onClick={() => handleAddRule(step)}>Crear Regla</button>
                        </>
                      )}
                      {step.action === actions.SMS && (
                        <>
                          <input type="number" placeholder="Número telefónico"></input>
                          <input type="text" placeholder="Mensaje"></input>
                          <section id="spacer"></section>
                          <button onClick={() => handleAddRule(step)}>Crear Regla</button>
                        </>
                      )}
                      {step.action === actions.Webhook && (
                        <>
                          <input type="text" placeholder="URL (http/https)"></input>
                          <button style={{ background: step.webhookMethod ? "red" : "" }} onClick={() => handleModalState({ ...step, webhookMethod: true })}>
                            POST
                          </button>
                          <button style={{ background: !step.webhookMethod ? "red" : "" }} onClick={() => handleModalState({ ...step, webhookMethod: false })}>
                            PUT
                          </button>
                          <section id="spacer"></section>
                          <button onClick={() => handleAddRule(step)}>Crear Regla</button>
                        </>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </>
  );
}

export default App;
