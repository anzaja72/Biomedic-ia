# SIGEB para agentes

SIGEB puede operarse por conversación dentro de la app o por HTTP.

## Asistente interno

El panel **Asistente** usa herramientas reales:

- `get_operational_summary`
- `search_equipment`
- `get_equipment`
- `create_equipment`
- `update_equipment`
- `list_maintenance`
- `schedule_maintenance`
- `list_trainings`
- `create_training`
- `build_report`
- `navigate_to`

`POST /api/agent/chat` recibe el historial y, si hay `GEMINI_API_KEY`, devuelve texto o `toolCalls`. El cliente ejecuta las herramientas y reenvía resultados.

Si no hay clave, la app usa un agente local en español con las mismas herramientas.

## Descubrimiento

```
GET /api/health
GET /api/agent/status
GET /api/v1/capabilities
GET /api/v1/schema/asset
GET /api/v1/schema/maintenance
GET /api/v1/schema/training
```

## Ejemplo de chat

```json
{
  "messages": [
    { "role": "user", "content": "¿Qué mantenimientos están vencidos?" }
  ]
}
```

Las escrituras de inventario y mantenimiento ocurren en la sesión autenticada o en el modo demostración del navegador, para respetar las reglas de Firestore.
