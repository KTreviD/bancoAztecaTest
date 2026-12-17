export type TriggerT = "Cliente creado" | "Pago recibido" | "Ticket sin respuesta";
export type CampoTypeT = "string" | "number";

export const disparadores: Record<TriggerT, Record<string, CampoTypeT>> = {
  "Cliente creado": { pais: "string", plan: "string" },
  "Pago recibido": { monto: "number", moneda: "string" },
  "Ticket sin respuesta": { horas_sin_respuesta: "number", prioridad: "string" },
};

export const operators = {
  string: ["Es igual a", "Contiene"],
  number: ["Es igual a", "Mayor que", "Menor que"],
};

export interface ConditionI {
  campo: string;
  operator: string;
  value: string | number;
}

export type ActionI = { type: "Email"; email: string; asunto: string; cuerpo: string } | { type: "SMS"; telefono: string; mensaje: string } | { type: "Webhook"; url: string; method: "POST" | "PUT" };

export interface RuleI {
  nombre: string;
  activa: boolean;
  trigger: TriggerT | "";
  combined: boolean; // true = Y, false = O
  conditions: ConditionI[];
  actions: ActionI[];
}

export interface SavedRuleI extends RuleI {
  id: string;
}
