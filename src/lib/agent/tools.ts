import {
  createEquipment,
  createSchedule,
  createTraining,
  findEquipment,
  getEquipment,
  listEquipment,
  listSchedules,
  listTrainings,
  resolveEquipment,
  updateEquipment,
} from '../dataStore';
import { statusLabel, typeLabel } from '../labels';
import { Equipment } from '../../types';

export interface ToolExecutionResult {
  ok: boolean;
  summary: string;
  data?: unknown;
  navigateTo?: string;
  mutated?: boolean;
}

function asString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value.trim() : undefined;
}

function normalizeDate(value?: string): string {
  if (!value) return new Date().toISOString();
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return new Date().toISOString();
  return parsed.toISOString();
}

function equipmentLine(item: Equipment) {
  return `${item.name} · ${item.brand} ${item.model} · serie ${item.series} · ${item.location} · ${statusLabel(item.status)}`;
}

export async function executeAgentTool(
  name: string,
  args: Record<string, unknown> = {}
): Promise<ToolExecutionResult> {
  try {
    switch (name) {
      case 'get_operational_summary': {
        const [equipment, schedules] = await Promise.all([listEquipment(), listSchedules()]);
        const overdue = schedules.filter((item) => item.status === 'overdue');
        const pending = schedules.filter((item) => item.status === 'pending');
        const data = {
          total: equipment.length,
          operational: equipment.filter((item) => item.status === 'operational').length,
          maintenance: equipment.filter((item) => item.status === 'maintenance').length,
          outOfService: equipment.filter((item) => item.status === 'out_of_service').length,
          overdue: overdue.length,
          pending: pending.length,
          overdueItems: overdue.map((item) => item.equipmentName || item.equipmentId),
        };
        return {
          ok: true,
          data,
          summary: `Hay ${data.total} equipos: ${data.operational} operativos, ${data.maintenance} en mantenimiento y ${data.outOfService} fuera de servicio. Mantenimientos vencidos: ${data.overdue}. Próximos: ${data.pending}.`,
        };
      }

      case 'search_equipment': {
        const equipment = await listEquipment();
        let results = findEquipment(equipment, asString(args.query) || '');
        const status = asString(args.status);
        const location = asString(args.location);
        if (status) results = results.filter((item) => item.status === status);
        if (location) {
          results = results.filter((item) =>
            item.location?.toLowerCase().includes(location.toLowerCase())
          );
        }
        return {
          ok: true,
          data: results,
          summary:
            results.length === 0
              ? 'No encontré equipos con esos criterios.'
              : `Encontré ${results.length} equipo(s):\n${results.map(equipmentLine).join('\n')}`,
        };
      }

      case 'get_equipment': {
        const equipment = await listEquipment();
        const found =
          resolveEquipment(equipment, {
            id: asString(args.id),
            series: asString(args.series),
            name: asString(args.name),
            query: asString(args.query),
          }) || (asString(args.id) ? await getEquipment(asString(args.id)!) : null);
        if (!found) {
          return { ok: false, summary: 'No encontré ese equipo.' };
        }
        return {
          ok: true,
          data: found,
          navigateTo: `/assets/${found.id}`,
          summary: equipmentLine(found),
        };
      }

      case 'create_equipment': {
        const name = asString(args.name);
        const brand = asString(args.brand);
        const model = asString(args.model);
        const series = asString(args.series);
        const location = asString(args.location);
        if (!name || !brand || !model || !series || !location) {
          return {
            ok: false,
            summary: 'Para registrar un equipo necesito nombre, marca, modelo, serie y ubicación.',
          };
        }
        const created = await createEquipment({
          name,
          brand,
          model,
          series,
          location,
          equipmentType: asString(args.equipmentType) || 'Biomédico',
          status: (asString(args.status) as Equipment['status']) || 'operational',
          acquisitionDate: asString(args.acquisitionDate) || new Date().toISOString().slice(0, 10),
        });
        return {
          ok: true,
          data: created,
          mutated: true,
          navigateTo: `/assets/${created.id}`,
          summary: `Registré ${created.name} (${created.series}) en ${created.location}.`,
        };
      }

      case 'update_equipment': {
        const equipment = await listEquipment();
        const found = resolveEquipment(equipment, {
          id: asString(args.id),
          query: asString(args.query) || asString(args.name),
        });
        if (!found) return { ok: false, summary: 'No encontré el equipo a actualizar.' };
        const patch: Partial<Equipment> = {};
        if (asString(args.status)) patch.status = asString(args.status) as Equipment['status'];
        if (asString(args.location)) patch.location = asString(args.location);
        if (asString(args.name) && asString(args.id)) patch.name = asString(args.name);
        if (Object.keys(patch).length === 0) {
          return { ok: false, summary: 'Indica qué dato debo actualizar: estado o ubicación.' };
        }
        await updateEquipment(found.id, patch);
        return {
          ok: true,
          mutated: true,
          navigateTo: `/assets/${found.id}`,
          summary: `Actualicé ${found.name}.`,
          data: { ...found, ...patch },
        };
      }

      case 'list_maintenance': {
        const [schedules, equipment] = await Promise.all([listSchedules(), listEquipment()]);
        const status = asString(args.status);
        const query = asString(args.query)?.toLowerCase();
        const named = schedules.map((item) => {
          const asset = equipment.find((eq) => eq.id === item.equipmentId);
          return {
            ...item,
            equipmentName: item.equipmentName || asset?.name || item.equipmentId,
            location: asset?.location,
          };
        });
        const filtered = named.filter((item) => {
          if (status && item.status !== status) return false;
          if (!query) return true;
          return `${item.equipmentName} ${item.equipmentId}`.toLowerCase().includes(query);
        });
        return {
          ok: true,
          data: filtered,
          summary:
            filtered.length === 0
              ? 'No hay mantenimientos con esos criterios.'
              : filtered
                  .map(
                    (item) =>
                      `${item.equipmentName}: ${typeLabel(item.type)} · ${statusLabel(item.status)} · ${item.scheduledDate.slice(0, 10)}`
                  )
                  .join('\n'),
        };
      }

      case 'schedule_maintenance': {
        const equipment = await listEquipment();
        const found = resolveEquipment(equipment, {
          id: asString(args.equipmentId),
          query: asString(args.query),
        });
        if (!found) {
          return { ok: false, summary: 'Necesito saber a qué equipo programarle el mantenimiento.' };
        }
        const created = await createSchedule({
          equipmentId: found.id,
          equipmentName: found.name,
          scheduledDate: normalizeDate(asString(args.scheduledDate)),
          type: (asString(args.type) as 'preventive' | 'corrective' | 'calibration') || 'preventive',
          status: 'pending',
        });
        await updateEquipment(found.id, {
          nextMaintenanceDate: created.scheduledDate,
        });
        return {
          ok: true,
          data: created,
          mutated: true,
          navigateTo: '/maintenance',
          summary: `Programé ${typeLabel(created.type).toLowerCase()} para ${found.name} el ${created.scheduledDate.slice(0, 10)}.`,
        };
      }

      case 'list_trainings': {
        const trainings = await listTrainings();
        return {
          ok: true,
          data: trainings,
          summary:
            trainings.length === 0
              ? 'No hay capacitaciones registradas.'
              : trainings
                  .map((item) => `${item.title} · ${item.trainer} · ${item.date.slice(0, 10)}`)
                  .join('\n'),
        };
      }

      case 'create_training': {
        const title = asString(args.title);
        const trainer = asString(args.trainer);
        if (!title || !trainer) {
          return { ok: false, summary: 'Para registrar una capacitación necesito título e instructor.' };
        }
        const created = await createTraining({
          title,
          trainer,
          description: asString(args.description) || '',
          date: normalizeDate(asString(args.date)),
          attendees: Array.isArray(args.attendees)
            ? args.attendees.map(String)
            : [],
        });
        return {
          ok: true,
          data: created,
          mutated: true,
          navigateTo: '/trainings',
          summary: `Registré la capacitación "${created.title}".`,
        };
      }

      case 'build_report': {
        const kind = asString(args.kind) || 'management';
        const [equipment, schedules] = await Promise.all([listEquipment(), listSchedules()]);
        const overdue = schedules.filter((item) => item.status === 'overdue');
        if (kind === 'inventory') {
          return {
            ok: true,
            navigateTo: '/reports',
            data: equipment,
            summary: `Inventario: ${equipment.length} equipos.\n${equipment.map(equipmentLine).join('\n')}`,
          };
        }
        if (kind === 'overdue') {
          return {
            ok: true,
            navigateTo: '/reports',
            data: overdue,
            summary:
              overdue.length === 0
                ? 'No hay mantenimientos vencidos.'
                : `Hay ${overdue.length} mantenimiento(s) vencido(s):\n${overdue
                    .map((item) => `${item.equipmentName || item.equipmentId} · ${item.scheduledDate.slice(0, 10)}`)
                    .join('\n')}`,
          };
        }
        return {
          ok: true,
          navigateTo: '/reports',
          data: { equipment, schedules },
          summary: `Informe de gestión: ${equipment.length} equipos, ${schedules.filter((s) => s.status === 'completed').length} mantenimientos realizados, ${overdue.length} vencidos y ${equipment.filter((e) => e.status === 'out_of_service').length} fuera de servicio.`,
        };
      }

      case 'navigate_to': {
        const page = asString(args.page) || 'dashboard';
        if (page === 'asset') {
          const equipment = await listEquipment();
          const found = resolveEquipment(equipment, {
            id: asString(args.equipmentId),
            query: asString(args.query),
          });
          if (!found) return { ok: false, summary: 'No encontré el equipo para abrir su ficha.' };
          return { ok: true, navigateTo: `/assets/${found.id}`, summary: `Abrí la ficha de ${found.name}.` };
        }
        const routes: Record<string, string> = {
          dashboard: '/',
          assets: '/assets',
          maintenance: '/maintenance',
          trainings: '/trainings',
          reports: '/reports',
        };
        return {
          ok: true,
          navigateTo: routes[page] || '/',
          summary: 'Listo, abrí esa pantalla.',
        };
      }

      default:
        return { ok: false, summary: `No reconozco la acción ${name}.` };
    }
  } catch (error) {
    return {
      ok: false,
      summary: error instanceof Error ? error.message : 'No pude completar la acción.',
    };
  }
}
