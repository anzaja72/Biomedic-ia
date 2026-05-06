# Configuración para Agente de IA - SIGEB API

Esta documentación describe cómo un agente de inteligencia artificial (o cualquier sistema externo) puede alimentar la base de datos de SIGEB mediante JSON.

## Punto de Enlace (Endpoint)
- **URL**: `https://<tu-app-url>/api/v1/ingest`
- **Método**: `POST`
- **Content-Type**: `application/json`

## Estructura de Datos para cada Funcionalidad

### 1. Registro de Activo Biomédico
Para cargar un nuevo equipo al inventario.

```json
{
  "type": "asset",
  "data": {
    "name": "Bomba de Infusión Volumétrica",
    "brand": "Mindray",
    "model": "SK-600I",
    "series": "SN987654321",
    "location": "UCI Adultos",
    "status": "operational",
    "equipmentType": "Biomédico",
    "acquisitionDate": "2026-01-15T00:00:00Z"
  }
}
```

### 2. Programación de Mantenimiento
Para agendar una nueva intervención técnica.

```json
{
  "type": "maintenance",
  "data": {
    "equipmentId": "ID_DEL_EQUIPO_FIREBASE",
    "type": "preventive",
    "scheduledDate": "2026-06-12T08:00:00Z",
    "status": "pending",
    "assignedTechId": "ID_DEL_TECNICO"
  }
}
```

### 3. Registro de Intervención (Hoja de Vida)
Para guardar el resultado de un mantenimiento realizado.

```json
{
  "type": "record",
  "data": {
    "equipmentId": "ID_DEL_EQUIPO",
    "techId": "ID_DEL_TECNICO",
    "date": "2026-05-06T12:00:00Z",
    "workDone": "Limpieza interna, calibración de sensores y prueba de batería.",
    "observations": "Se recomienda cambio de cable de poder en próximo ciclo."
  }
}
```

## Consultar Esquemas Dinámicamente
El agente puede consultar el esquema esperado en tiempo real:
`GET /api/v1/schema/asset`
`GET /api/v1/schema/maintenance`
