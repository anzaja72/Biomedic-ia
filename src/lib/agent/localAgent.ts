import { executeAgentTool, ToolExecutionResult } from './tools';

export interface LocalAgentTurn {
  text: string;
  results: ToolExecutionResult[];
}

function extractAfter(text: string, markers: string[]): string | undefined {
  for (const marker of markers) {
    const index = text.toLowerCase().indexOf(marker);
    if (index >= 0) {
      return text.slice(index + marker.length).trim();
    }
  }
  return undefined;
}

function cleanQuery(value: string) {
  return value
    .replace(/^(los|las|el|la|un|una|unos|unas)\s+/i, '')
    .replace(/^(equipos?|activos?)\s+(de|del|en)\s+/i, '')
    .replace(/^(de|del|en)\s+/i, '')
    .trim();
}

function parseCreateEquipment(message: string) {
  const lower = message.toLowerCase();
  const fields: Record<string, string> = {};
  const patterns: Array<[string, RegExp]> = [
    ['name', /(?:equipo(?:\s+llamad[oa])?|nombre)\s+([^,]+?)(?=\s*,|\s+marca|\s+modelo|\s+serie|$)/i],
    ['brand', /marca\s+([^,]+?)(?=\s*,|\s+modelo|\s+serie|\s+en\s|$)/i],
    ['model', /modelo\s+([^,]+?)(?=\s*,|\s+serie|\s+en\s|$)/i],
    ['series', /(?:serie|s\/n)\s+([^,]+?)(?=\s*,|\s+en\s|$)/i],
    ['location', /(?:ubicaci[oó]n|en)\s+([^,]+)$/i],
  ];
  for (const [key, pattern] of patterns) {
    const match = message.match(pattern);
    if (match?.[1]) fields[key] = match[1].replace(/^(llamad[oa]|un|una|el|la)\s+/i, '').trim();
  }
  if (!fields.name && lower.includes('registr')) {
    const fallback = message.replace(/registra(r)?( un| el)?( equipo)?/i, '').trim();
    if (fallback) fields.name = fallback.split(',')[0].replace(/^(llamad[oa]\s+)/i, '').trim();
  }
  return fields;
}

export async function runLocalAgent(message: string): Promise<LocalAgentTurn> {
  const text = message.trim();
  const lower = text.toLowerCase();
  const results: ToolExecutionResult[] = [];

  const run = async (name: string, args: Record<string, unknown> = {}) => {
    const result = await executeAgentTool(name, args);
    results.push(result);
    return result;
  };

  if (!text) {
    return { text: 'Dime qué necesitas: consultar un equipo, programar un mantenimiento o ver el estado del servicio.', results };
  }

  if (/(ayuda|qué puedes|que puedes|cómo funciona|como funciona)/.test(lower)) {
    return {
      text: 'Puedo consultar el inventario, registrar equipos, programar mantenimientos, revisar vencidos, crear capacitaciones y armar reportes. Prueba: "¿qué mantenimientos están vencidos?" o "registra un monitor Mindray, modelo uMEC 10, serie SN100, en UCI".',
      results,
    };
  }

  if (/(resumen|estado del servicio|c[oó]mo est[aá] el servicio|servicio hoy|c[oó]mo vamos|dashboard|panel)/.test(lower)) {
    const result = await run('get_operational_summary');
    return { text: result.summary, results };
  }

  if (/(vencid)/.test(lower)) {
    const result = await run('list_maintenance', { status: 'overdue' });
    return { text: result.summary, results };
  }

  if (/(reporte|informe)/.test(lower)) {
    const kind = lower.includes('inventario')
      ? 'inventory'
      : lower.includes('vencid')
        ? 'overdue'
        : 'management';
    const result = await run('build_report', { kind });
    return { text: result.summary, results };
  }

  if (/(capacitaci)/.test(lower) && /(registr|crea|nueva|agrega)/.test(lower)) {
    const title = extractAfter(text, ['capacitación', 'capacitacion']) || text;
    const result = await run('create_training', {
      title: title.replace(/^(sobre|de)\s+/i, '').slice(0, 80) || 'Capacitación técnica',
      trainer: 'Equipo biomédico',
      description: text,
    });
    return { text: result.summary, results };
  }

  if (/(capacitaci)/.test(lower)) {
    const result = await run('list_trainings');
    return { text: result.summary, results };
  }

  if (/(program|agenda|agenda[r]? mantenimiento|nuevo mantenimiento)/.test(lower)) {
    const query =
      extractAfter(text, ['para el', 'para la', 'para', 'del equipo', 'equipo']) || text;
    const dateMatch = text.match(/(\d{4}-\d{2}-\d{2}|\d{1,2}\/\d{1,2}\/\d{2,4})/);
    const type = lower.includes('correctiv')
      ? 'corrective'
      : lower.includes('calib')
        ? 'calibration'
        : 'preventive';
    const result = await run('schedule_maintenance', {
      query,
      scheduledDate: dateMatch?.[1] || new Date(Date.now() + 7 * 86400000).toISOString(),
      type,
    });
    return { text: result.summary, results };
  }

  if (/(registra|crear equipo|nuevo equipo|agrega(r)? equipo)/.test(lower)) {
    const fields = parseCreateEquipment(text);
    const result = await run('create_equipment', fields);
    return { text: result.summary, results };
  }

  if (/(fuera de servicio|inoperativ)/.test(lower) && /(pon|deja|marca|actualiza|cambia)/.test(lower)) {
    const query = extractAfter(text, ['el ', 'la ', 'equipo ']) || text;
    const result = await run('update_equipment', { query, status: 'out_of_service' });
    return { text: result.summary, results };
  }

  if (/(busca|encuentra|dónde está|donde esta|ficha|muéstrame|muestrame)/.test(lower)) {
    const query = cleanQuery(
      extractAfter(text, ['busca', 'encuentra', 'dónde está', 'donde esta', 'ficha de', 'muéstrame', 'muestrame']) ||
        text
    );
    const locationMatch = text.match(/(?:de|en)\s+([A-Za-zÁÉÍÓÚáéíóúñÑ0-9 ]+)$/);
    const result = await run('search_equipment', {
      query: locationMatch ? '' : query,
      location: locationMatch ? cleanQuery(locationMatch[1]) : undefined,
    });
    return { text: result.summary, results };
  }

  if (/(inventario|equipos|activos)/.test(lower)) {
    const result = await run('search_equipment', { query: '' });
    return { text: result.summary, results };
  }

  if (/(mantenimiento|cronograma|orden)/.test(lower)) {
    const result = await run('list_maintenance');
    return { text: result.summary, results };
  }

  const search = await run('search_equipment', { query: text });
  if (search.ok && Array.isArray(search.data) && search.data.length > 0) {
    return { text: search.summary, results };
  }

  const summary = await run('get_operational_summary');
  return {
    text: `No estoy seguro de esa instrucción. ${summary.summary} Puedes pedirme buscar un equipo, ver vencidos o registrar un mantenimiento.`,
    results,
  };
}
