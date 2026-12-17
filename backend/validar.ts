import { disparadores, operators } from "../shared/reglas.ts";
import type { TriggerT } from "../shared/reglas.ts";

function esObjeto(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function tieneTexto(value: unknown): value is string {
  return typeof value === "string" && value.trim() !== "";
}

export function validarRegla(rule: unknown) {
  if (!esObjeto(rule)) return "Regla inválida";
  if (!tieneTexto(rule.nombre)) return "El nombre es obligatorio";
  if (typeof rule.trigger !== "string" || !Object.hasOwn(disparadores, rule.trigger)) {
    return "El disparador no es válido";
  }
  if (typeof rule.activa !== "boolean" || typeof rule.combined !== "boolean") {
    return "Estado o combinación inválida";
  }

  if (!Array.isArray(rule.conditions)) return "Las condiciones deben ser una lista";

  const campos = disparadores[rule.trigger as TriggerT];
  for (const condition of rule.conditions) {
    if (!esObjeto(condition) || typeof condition.campo !== "string" || !Object.hasOwn(campos, condition.campo)) {
      return "Hay una condición con un campo que no corresponde al disparador";
    }
    const tipo = campos[condition.campo];
    if (typeof condition.operator !== "string" || !operators[tipo].includes(condition.operator)) {
      return "Hay una condición con un operador inválido";
    }
    if (tipo === "number" && (typeof condition.value !== "number" || !Number.isFinite(condition.value))) {
      return "El valor de la condición debe ser numérico";
    }
    if (tipo === "string" && !tieneTexto(condition.value)) return "Completa el valor de la condición";
  }

  if (!Array.isArray(rule.actions) || rule.actions.length === 0) return "Agrega al menos una acción";

  for (const action of rule.actions) {
    if (!esObjeto(action)) return "Acción inválida";
    switch (action.type) {
      case "Email":
        if (!tieneTexto(action.email) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(action.email)) {
          return "El correo no es válido";
        }
        if (!tieneTexto(action.asunto) || !tieneTexto(action.cuerpo)) return "Completa el asunto y cuerpo del correo";
        break;
      case "SMS":
        if (!tieneTexto(action.telefono) || !/^\+?[0-9]{7,15}$/.test(action.telefono)) return "El teléfono no es válido";
        if (!tieneTexto(action.mensaje) || action.mensaje.length > 160) return "El SMS debe tener entre 1 y 160 caracteres";
        break;
      case "Webhook":
        if (!tieneTexto(action.url) || !/^https?:\/\//i.test(action.url) || !URL.canParse(action.url)) {
          return "La URL del Webhook debe ser HTTP o HTTPS";
        }
        if (action.method !== "POST" && action.method !== "PUT") return "El método del Webhook debe ser POST o PUT";
        break;
      default:
        return "Tipo de acción inválido";
    }
  }

  return null;
}
