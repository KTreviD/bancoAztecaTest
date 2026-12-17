import express from "express";
import type { ErrorRequestHandler } from "express";
import { existsSync, readFileSync, writeFileSync, renameSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";
import { validarRegla } from "./validar.ts";
import type { RuleI, SavedRuleI } from "../shared/reglas.ts";

export function crearApp(archivo: string) {
  const app = express();
  app.use(express.json());

  let rules: SavedRuleI[] = existsSync(archivo) ? JSON.parse(readFileSync(archivo, "utf8")) : [];

  function guardarReglas(nuevasReglas: SavedRuleI[]) {
    writeFileSync(archivo + ".tmp", JSON.stringify(nuevasReglas, null, 2));
    renameSync(archivo + ".tmp", archivo);
    rules = nuevasReglas;
  }

  function nombreRepetido(nombre: string, id?: string) {
    return rules.some((rule) => rule.id !== id && rule.nombre.trim().toLowerCase() === nombre.trim().toLowerCase());
  }

  function datosRegla(body: RuleI): RuleI {
    return {
      nombre: body.nombre.trim(),
      activa: body.activa,
      trigger: body.trigger,
      combined: body.combined,
      conditions: body.conditions,
      actions: body.actions,
    };
  }

  app.get("/api/rules", (_req, res) => {
    res.json(rules);
  });

  app.get("/api/rules/:id", (req, res) => {
    const rule = rules.find((rule) => rule.id === req.params.id);
    if (!rule) return res.status(404).json({ message: "Regla no encontrada" });
    res.json(rule);
  });

  app.post("/api/rules", (req, res) => {
    const error = validarRegla(req.body);
    if (error) return res.status(422).json({ message: error });
    if (nombreRepetido(req.body.nombre)) {
      return res.status(409).json({ message: "Ya existe una regla con ese nombre" });
    }

    const rule: SavedRuleI = { ...datosRegla(req.body), id: randomUUID() };
    guardarReglas([...rules, rule]);
    res.status(201).json(rule);
  });

  app.put("/api/rules/:id", (req, res) => {
    const rule = rules.find((rule) => rule.id === req.params.id);
    if (!rule) return res.status(404).json({ message: "Regla no encontrada" });

    const error = validarRegla(req.body);
    if (error) return res.status(422).json({ message: error });
    if (nombreRepetido(req.body.nombre, rule.id)) {
      return res.status(409).json({ message: "Ya existe una regla con ese nombre" });
    }

    const nuevaRegla = { ...datosRegla(req.body), id: rule.id };
    guardarReglas(rules.map((item) => (item.id === rule.id ? nuevaRegla : item)));
    res.json(nuevaRegla);
  });

  app.patch("/api/rules/:id/active", (req, res) => {
    const rule = rules.find((rule) => rule.id === req.params.id);
    if (!rule) return res.status(404).json({ message: "Regla no encontrada" });
    if (typeof req.body?.activa !== "boolean") {
      return res.status(422).json({ message: "El estado debe ser true o false" });
    }

    const nuevaRegla = { ...rule, activa: req.body.activa };
    guardarReglas(rules.map((item) => (item.id === rule.id ? nuevaRegla : item)));
    res.json(nuevaRegla);
  });

  const manejarError: ErrorRequestHandler = (error, _req, res, _next) => {
    if (error.type === "entity.parse.failed") {
      res.status(400).json({ message: "JSON inválido" });
    } else if (error.type === "entity.too.large") {
      res.status(413).json({ message: "La solicitud es demasiado grande" });
    } else {
      console.error(error);
      res.status(500).json({ message: "Error al guardar o consultar las reglas" });
    }
  };
  app.use((_req, res) => res.status(404).json({ message: "Ruta no encontrada" }));
  app.use(manejarError);
  return app;
}

if (import.meta.main) {
  const archivo = process.env.DATA_FILE || fileURLToPath(new URL("./reglas.json", import.meta.url));
  crearApp(archivo).listen(3001, "127.0.0.1", () => console.log("API iniciada en http://localhost:3001"));
}
