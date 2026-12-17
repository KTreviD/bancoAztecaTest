# Reglas de notificación

Proyecto de práctica en React, TypeScript y Express.

## Cómo correrlo

Necesitas Node.js 24. Desde la raíz del proyecto:

```bash
npm ci
```

En una terminal:

```bash
npm run dev:back
```

En otra:

```bash
npm run dev:front
```

El Front-End se abre en http://localhost:5173 y el Back-End en el puerto 3001. El proxy de Vite manda las peticiones de `/api` al servidor.

Las reglas se guardan en `backend/reglas.json`. El archivo se crea al guardar la primera regla.

## Endpoints

| Método | Endpoint                | Descripción        |
| ------ | ----------------------- | ------------------ |
| GET    | `/api/rules`            | Lista las reglas   |
| GET    | `/api/rules/:id`        | Consulta una regla |
| POST   | `/api/rules`            | Crea una regla     |
| PUT    | `/api/rules/:id`        | Edita una regla    |
| PATCH  | `/api/rules/:id/active` | Cambia el estado   |

Ejemplo de POST:

```json
{
  "nombre": "Pago grande",
  "activa": true,
  "trigger": "Pago recibido",
  "combined": true,
  "conditions": [{ "campo": "monto", "operator": "Mayor que", "value": 500 }],
  "actions": [{ "type": "Email", "email": "avisos@example.com", "asunto": "Pago", "cuerpo": "Nuevo pago" }]
}
```

`combined: true` significa Y; `false` significa O. Para SMS se guardan `telefono` y `mensaje`; para Webhook, `url` y `method`. PATCH recibe `{"activa": false}`.

La API devuelve 201 al crear, 200 al consultar o editar, 400 si el JSON está mal formado, 404 si no existe, 409 si el nombre está repetido, 422 si son inválidos los datos y 500 ante un error del servidor. Los errores contienen `{"message": "..."}`.

## Decisiones

- El estado de las reglas vive en App y el formulario completo en EditorRegla. Uso useState porque no hay estado global complejo; los pasos reciben la regla y una función para cambiarla.
- Compartí los tipos, campos y operadores para no escribir el mismo catálogo dos veces. El navegador valida los inputs con HTML y el Back-End valida la regla antes de guardarla.
- Si cambia el disparador, confirmo antes de borrar las condiciones, porque dejan de corresponder al evento. Las acciones se conservan.
- Usé un JSON por el tamaño del ejercicio. El servidor comprueba el nombre y guarda de forma síncrona, de modo que dos solicitudes del mismo proceso no puedan crear duplicados. Para varias instancias sería mejor una base de datos.
- Patrones sencillos de email, teléfono de 7 a 15 dígitos y URL HTTP/HTTPS; no se comprueba que existan realmente.

## Pruebas

```bash
npm test
npm run build
npm run lint
```

Incluye búsqueda, filtro de estado y resumen. El sistema guarda configuraciones, no las ejecuta. No incluye Docker ni autenticación.

Versión de práctica posterior al ejercicio original.
