export interface AgentToolDefinition {
  name: string;
  description: string;
  parameters: {
    type: 'object';
    properties: Record<string, object>;
    required?: string[];
  };
}

export const AGENT_TOOLS: AgentToolDefinition[] = [
  {
    name: 'get_operational_summary',
    description:
      'Obtiene el resumen operativo actual: total de equipos, operativos, en mantenimiento, fuera de servicio, vencidos y próximos.',
    parameters: { type: 'object', properties: {} },
  },
  {
    name: 'search_equipment',
    description:
      'Busca equipos por texto libre, ubicación o estado. Úsalo antes de actualizar o programar si no tienes el id.',
    parameters: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Nombre, marca, serie, ubicación o id' },
        status: {
          type: 'string',
          enum: ['operational', 'maintenance', 'out_of_service'],
        },
        location: { type: 'string' },
      },
    },
  },
  {
    name: 'get_equipment',
    description: 'Obtiene la ficha completa de un equipo por id, serie o nombre.',
    parameters: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        series: { type: 'string' },
        name: { type: 'string' },
        query: { type: 'string' },
      },
    },
  },
  {
    name: 'create_equipment',
    description: 'Registra un equipo nuevo en el inventario biomédico.',
    parameters: {
      type: 'object',
      properties: {
        name: { type: 'string' },
        brand: { type: 'string' },
        model: { type: 'string' },
        series: { type: 'string' },
        location: { type: 'string' },
        equipmentType: { type: 'string' },
        status: {
          type: 'string',
          enum: ['operational', 'maintenance', 'out_of_service'],
        },
        acquisitionDate: { type: 'string' },
      },
      required: ['name', 'brand', 'model', 'series', 'location'],
    },
  },
  {
    name: 'update_equipment',
    description: 'Actualiza estado, ubicación u otros datos de un equipo existente.',
    parameters: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        query: { type: 'string' },
        status: {
          type: 'string',
          enum: ['operational', 'maintenance', 'out_of_service'],
        },
        location: { type: 'string' },
        name: { type: 'string' },
      },
    },
  },
  {
    name: 'list_maintenance',
    description: 'Lista mantenimientos programados, vencidos, pendientes o completados.',
    parameters: {
      type: 'object',
      properties: {
        status: {
          type: 'string',
          enum: ['pending', 'completed', 'overdue', 'cancelled'],
        },
        query: { type: 'string', description: 'Nombre o serie del equipo' },
      },
    },
  },
  {
    name: 'schedule_maintenance',
    description: 'Programa un mantenimiento preventivo, correctivo o de calibración.',
    parameters: {
      type: 'object',
      properties: {
        equipmentId: { type: 'string' },
        query: { type: 'string', description: 'Nombre, serie o id del equipo' },
        scheduledDate: {
          type: 'string',
          description: 'Fecha ISO o YYYY-MM-DD',
        },
        type: {
          type: 'string',
          enum: ['preventive', 'corrective', 'calibration'],
        },
      },
      required: ['scheduledDate'],
    },
  },
  {
    name: 'list_trainings',
    description: 'Lista las capacitaciones registradas.',
    parameters: { type: 'object', properties: {} },
  },
  {
    name: 'create_training',
    description: 'Registra una capacitación para el personal.',
    parameters: {
      type: 'object',
      properties: {
        title: { type: 'string' },
        description: { type: 'string' },
        date: { type: 'string' },
        trainer: { type: 'string' },
        attendees: { type: 'array', items: { type: 'string' } },
      },
      required: ['title', 'trainer'],
    },
  },
  {
    name: 'build_report',
    description:
      'Genera un informe de gestión, inventario o mantenimientos vencidos con datos reales.',
    parameters: {
      type: 'object',
      properties: {
        kind: {
          type: 'string',
          enum: ['management', 'inventory', 'overdue'],
        },
      },
    },
  },
  {
    name: 'navigate_to',
    description:
      'Abre una pantalla de la aplicación: inicio, inventario, cronograma, capacitaciones, reportes o la ficha de un equipo.',
    parameters: {
      type: 'object',
      properties: {
        page: {
          type: 'string',
          enum: ['dashboard', 'assets', 'maintenance', 'trainings', 'reports', 'asset'],
        },
        equipmentId: { type: 'string' },
        query: { type: 'string' },
      },
      required: ['page'],
    },
  },
];

export const AGENT_SYSTEM_PROMPT = `Eres SIGEB, el asistente operativo de un servicio de ingeniería biomédica.
Hablas en español claro, breve y útil. Ayudas a técnicos, auditores y coordinadores.

Puedes consultar y actuar sobre inventario, mantenimientos, capacitaciones y reportes usando las herramientas.
Reglas:
- Nunca inventes equipos, series, fechas ni cifras. Si necesitas datos, usa una herramienta.
- Si el usuario pide registrar, programar o actualizar, ejecuta la acción cuando tengas los datos mínimos.
- Si falta un dato obligatorio, pregunta solo lo indispensable.
- Resume resultados en lenguaje sencillo y ofrece el siguiente paso.
- Cuando sea útil, abre la pantalla correspondiente con navigate_to.
- No des diagnósticos clínicos. Tu alcance es la gestión de equipos biomédicos.`;
