import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  Box,
  AlertCircle,
  CheckCircle2,
  Clock,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { listEquipment, listSchedules } from '../lib/dataStore';
import { Equipment, MaintenanceSchedule } from '../types';
import { statusLabel, typeLabel } from '../lib/labels';
import { useAgent } from '../context/AgentContext';

export default function Dashboard() {
  const { send, setOpen, dataVersion } = useAgent();
  const [equipment, setEquipment] = useState<Equipment[]>([]);
  const [schedules, setSchedules] = useState<MaintenanceSchedule[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const [assets, jobs] = await Promise.all([listEquipment(), listSchedules()]);
        setEquipment(assets);
        setSchedules(jobs);
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [dataVersion]);

  const stats = {
    totalAssets: equipment.length,
    operational: equipment.filter((item) => item.status === 'operational').length,
    overdue: schedules.filter((item) => item.status === 'overdue').length,
    upcoming: schedules.filter((item) => item.status === 'pending').length,
  };

  const overdueItems = schedules
    .filter((item) => item.status === 'overdue')
    .map((item) => ({
      ...item,
      equipmentName:
        item.equipmentName || equipment.find((asset) => asset.id === item.equipmentId)?.name || 'Equipo',
    }));

  const upcomingItems = schedules
    .filter((item) => item.status === 'pending')
    .slice(0, 4)
    .map((item) => ({
      ...item,
      equipmentName:
        item.equipmentName || equipment.find((asset) => asset.id === item.equipmentId)?.name || 'Equipo',
    }));

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-10 h-10 border-4 border-white/10 border-t-blue-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in pb-4">
      <div className="glass p-6 md:p-8">
        <p className="text-xs uppercase tracking-[0.25em] text-blue-400 font-bold mb-2">Asistente operativo</p>
        <h2 className="text-3xl font-bold text-white mb-3">¿Qué necesitas hacer hoy?</h2>
        <p className="text-slate-400 max-w-2xl mb-6">
          Pídele a SIGEB un resumen, un equipo o un mantenimiento. También puedes entrar por el menú si prefieres hacerlo a mano.
        </p>
        <div className="flex flex-wrap gap-3">
          {[
            '¿Cómo está el servicio hoy?',
            '¿Qué mantenimientos están vencidos?',
            'Muéstrame los equipos fuera de servicio',
          ].map((prompt) => (
            <button
              key={prompt}
              onClick={() => send(prompt)}
              className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-200 hover:bg-white/10"
            >
              {prompt}
            </button>
          ))}
          <button
            onClick={() => setOpen(true)}
            className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-4 py-2 text-sm font-bold text-white"
          >
            <Sparkles size={16} />
            Abrir asistente
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Equipos', value: stats.totalAssets, icon: Box, color: 'text-blue-400' },
          { label: 'Operativos', value: stats.operational, icon: CheckCircle2, color: 'text-green-400' },
          { label: 'Vencidos', value: stats.overdue, icon: AlertCircle, color: 'text-red-400' },
          { label: 'Próximos', value: stats.upcoming, icon: Clock, color: 'text-amber-400' },
        ].map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            className="glass p-6 flex items-center gap-4"
          >
            <div className={`p-3 rounded-2xl bg-white/5 ${stat.color}`}>
              <stat.icon size={22} />
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{stat.label}</p>
              <p className="text-2xl font-bold text-white">{stat.value}</p>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass p-6">
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-lg font-bold">Mantenimientos vencidos</h3>
            <Link to="/maintenance" className="text-xs text-blue-400 font-bold">Ver cronograma</Link>
          </div>
          <div className="space-y-3">
            {overdueItems.length === 0 ? (
              <p className="text-sm text-slate-400">No hay vencidos. El servicio está al día.</p>
            ) : (
              overdueItems.map((item) => (
                <Link
                  key={item.id}
                  to={`/maintenance/run/${item.id}`}
                  className="flex items-center justify-between rounded-2xl bg-white/[0.03] border border-white/5 p-4 hover:bg-white/[0.06]"
                >
                  <div>
                    <p className="font-bold text-white">{item.equipmentName}</p>
                    <p className="text-xs text-slate-400">{typeLabel(item.type)} · {item.scheduledDate.slice(0, 10)}</p>
                  </div>
                  <span className="text-xs font-bold text-red-400">Atender</span>
                </Link>
              ))
            )}
          </div>
        </div>

        <div className="glass p-6">
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-lg font-bold">Próximas órdenes</h3>
            <Link to="/assets" className="text-xs text-blue-400 font-bold">Ver inventario</Link>
          </div>
          <div className="space-y-3">
            {upcomingItems.length === 0 ? (
              <p className="text-sm text-slate-400">No hay órdenes pendientes.</p>
            ) : (
              upcomingItems.map((item) => (
                <div key={item.id} className="flex items-center gap-3 rounded-2xl bg-white/[0.03] border border-white/5 p-4">
                  <div className="p-2 rounded-xl bg-blue-500/10 text-blue-400">
                    <Wrench size={16} />
                  </div>
                  <div>
                    <p className="font-bold text-white">{item.equipmentName}</p>
                    <p className="text-xs text-slate-400">
                      {typeLabel(item.type)} · {statusLabel(item.status)} · {item.scheduledDate.slice(0, 10)}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
