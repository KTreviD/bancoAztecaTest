import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { once } from "node:events";
import { crearApp } from "./index.ts";
import { validarRegla } from "./validar.ts";
import type { RuleI } from "../shared/reglas.ts";

const regla: RuleI = {
  nombre: "Pago grande",
  activa: true,
  trigger: "Pago recibido",
  combined: true,
  conditions: [{ campo: "monto", operator: "Mayor que", value: 500 }],
  actions: [
    { type: "Email", email: "test@example.com", asunto: "Pago", cuerpo: "Nuevo pago" },
    { type: "SMS", telefono: "+525512345678", mensaje: "Pago recibido" },
    { type: "Webhook", url: "https://example.com/pagos", method: "PUT" },
  ],
};

test("acepta cero condiciones, varias acciones y el número cero", () => {
  assert.equal(validarRegla(regla), null);
  assert.equal(validarRegla({ ...regla, conditions: [] }), null);
  assert.equal(validarRegla({ ...regla, conditions: [{ campo: "monto", operator: "Es igual a", value: 0 }] }), null);
});

test("rechaza condiciones y acciones inválidas", () => {
  assert.ok(validarRegla({ ...regla, trigger: "Cliente creado" }));
  assert.ok(validarRegla({ ...regla, conditions: [{ campo: "monto", operator: "Contiene", value: 500 }] }));
  assert.ok(validarRegla({ ...regla, conditions: [{ campo: "monto", operator: "Mayor que", value: "500" }] }));
  assert.ok(validarRegla({ ...regla, nombre: "  " }));
  assert.ok(validarRegla({ ...regla, actions: [] }));
  assert.ok(validarRegla({ ...regla, actions: [{ type: "Email", email: "mal", asunto: "Pago", cuerpo: "Mensaje" }] }));
  assert.ok(validarRegla({ ...regla, actions: [{ type: "SMS", telefono: "abc", mensaje: "Hola" }] }));
  assert.ok(validarRegla({ ...regla, actions: [{ type: "SMS", telefono: "+525512345678", mensaje: "a".repeat(161) }] }));
  assert.ok(validarRegla({ ...regla, actions: [{ type: "Webhook", url: "ftp://example.com", method: "POST" }] }));
  assert.ok(validarRegla({ ...regla, actions: [{ type: "Webhook", url: "https://example.com", method: "GET" }] }));
});

test("crear, editar, activar/desactivar, duplicados y persistencia", async (t) => {
  const carpeta = await mkdtemp(join(tmpdir(), "reglas-"));
  const archivo = join(carpeta, "reglas.json");
  const server = crearApp(archivo).listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(async () => {
    server.close();
    await rm(carpeta, { recursive: true, force: true });
  });
  const address = server.address();
  assert.ok(address && typeof address !== "string");
  const url = "http://127.0.0.1:" + address.port + "/api/rules";

  const crear = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(regla),
  });
  assert.equal(crear.status, 201);
  const creada = await crear.json();

  const duplicada = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...regla, nombre: " PAGO GRANDE " }),
  });
  assert.equal(duplicada.status, 409);

  const invalida = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...regla, actions: [] }),
  });
  assert.equal(invalida.status, 422);

  const editada = await fetch(url + "/" + creada.id, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...regla, trigger: "Cliente creado", conditions: [] }),
  });
  assert.equal(editada.status, 200);

  const estado = await fetch(url + "/" + creada.id + "/active", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ activa: false }),
  });
  assert.equal(estado.status, 200);
  const guardadas = JSON.parse(await readFile(archivo, "utf8"));
  assert.equal(guardadas.length, 1);
  assert.equal(guardadas[0].activa, false);
  assert.equal(guardadas[0].trigger, "Cliente creado");
  assert.deepEqual(guardadas[0].conditions, []);
  assert.equal((await fetch(url + "/no-existe")).status, 404);
  assert.deepEqual(await (await fetch(url)).json(), guardadas);
});
