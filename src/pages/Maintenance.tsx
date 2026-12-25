import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Clock, CheckCircle2, AlertCircle, Wrench, Search, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Equipment, MaintenanceSchedule } from '../types';
import { createSchedule, listEquipment, listSchedules } from '../lib/dataStore';
import { statusLabel, typeLabel } from '../lib/labels';
import { useAgent } from '../context/AgentContext';

export default function Maintenance() {
  const { dataVersion, bumpData, send } = useAgent();
  const [schedules, setSchedules] = useState<MaintenanceSchedule[]>([]);
  const [equipment, setEquipment] = useState<Equipment[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    equipmentId: '',
    type: 'preventive' as MaintenanceSchedule['type'],
    scheduledDate: new Date().toISOString().slice(0, 10),
  });

  useEffect(() => {
    fetchData();
  }, [dataVersion]);

  async function fetchData() {
    setLoading(true);
    try {
      const [jobs, assets] = await Promise.all([listSchedules(), listEquipment()]);
      setSchedules(jobs);
      setEquipment(assets);
    } catch (error) {
      console.error('Error fetching schedules:', error);
    } finally {
      setLoading(false);
    }
  }

  const rows = useMemo(() => {
    return schedules
      .map((item) => {
        const asset = equipment.find((eq) => eq.id === item.equipmentId);
        return {
          ...item,
          equipmentName: item.equipmentName || asset?.name || 'Equipo',
          location: asset?.location || 'Sin ubicación',
        };
      })
      .filter((item) => {
        const matchesSearch = `${item.equipmentName} ${item.location}`.toLowerCase().includes(search.toLowerCase());
        const matchesStatus = statusFilter === 'all' ? true : item.status === statusFilter;
        return matchesSearch && matchesStatus;
      })
      .sort((a, b) => a.scheduledDate.localeCompare(b.scheduledDate));
  }, [schedules, equipment, search, statusFilter]);

  const handleCreate = async (event: React.FormEvent) => {
    event.preventDefault();
    const asset = equipment.find((item) => item.id === form.equipmentId);
    if (!asset) return;
    await createSchedule({
      equipmentId: asset.id,
      equipmentName: asset.name,
      scheduledDate: new Date(form.scheduledDate).toISOString(),
      type: form.type,
      status: 'pending',
    });
    setOpen(false);
    bumpData();
  };

  const statusIcon = (status: string) => {
    if (status === 'completed') return <CheckCircle2 size={16} className="text-green-400" />;
    if (status === 'overdue') return <AlertCircle size={16} className="text-red-400" />;
    return <Clock size={16} className="text-amber-400" />;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Mantenimiento</h2>
          <p className="text-sm text-slate-400">Consulta, programa y ejecuta órdenes de trabajo.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => send('Programa un mantenimiento preventivo para la próxima semana')} className="px-4 py-2 glass text-sm font-bold">
            Pedir al asistente
          </button>
          <button onClick={() => setOpen(true)} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-2xl text-sm font-bold">
            <Plus size={18} /> Nueva orden
          </button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Buscar equipo..."
            className="w-full pl-10 pr-4 py-3 glass rounded-2xl text-sm text-white outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          className="px-4 py-3 glass rounded-2xl text-sm text-white"
        >
          <option className="bg-[#0f172a]" value="all">Todos</option>
          <option className="bg-[#0f172a]" value="overdue">Vencidos</option>
          <option className="bg-[#0f172a]" value="pending">Programados</option>
          <option className="bg-[#0f172a]" value="completed">Realizados</option>
        </select>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {loading ? (
          Array(4).fill(0).map((_, index) => <div key={index} className="h-24 glass animate-pulse" />)
        ) : rows.length > 0 ? (
          rows.map((task, index) => (
            <motion.div
              key={task.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.03 }}
              className="glass p-4 flex items-center gap-4"
            >
              <div className="flex flex-col items-center justify-center w-16 h-16 rounded-xl bg-white/5">
                <span className="text-[10px] font-bold uppercase text-slate-400">{task.scheduledDate.slice(5, 7)}</span>
                <span className="text-xl font-bold">{task.scheduledDate.slice(8, 10)}</span>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1 text-xs">
                  <span className="px-2 py-0.5 rounded bg-blue-500/10 text-blue-300 font-bold">{typeLabel(task.type)}</span>
                  <span className="flex items-center gap-1 text-slate-400">
                    {statusIcon(task.status)} {statusLabel(task.status)}
                  </span>
                </div>
                <h4 className="text-base font-bold truncate">{task.equipmentName}</h4>
                <p className="text-xs text-slate-400">{task.location}</p>
              </div>
              {task.status !== 'completed' && (
                <Link
                  to={`/maintenance/run/${task.id}`}
                  className="p-3 bg-white/5 hover:bg-blue-600 rounded-xl"
                  title="Ejecutar mantenimiento"
                >
                  <Wrench size={20} />
                </Link>
              )}
            </motion.div>
          ))
        ) : (
          <div className="py-20 glass flex flex-col items-center justify-center text-center">
            <h3 className="text-lg font-bold">No hay órdenes con ese filtro</h3>
            <p className="text-slate-400 text-sm">Crea una orden o pide al asistente que la programe.</p>
          </div>
        )}
      </div>

      <AnimatePresence>
        {open && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed inset-0 bg-black/70 z-50" onClick={() => setOpen(false)} />
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="fixed left-1/2 top-1/2 z-[60] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 glass bg-[#0f172a] p-8">
              <div className="flex justify-between mb-6">
                <h3 className="text-xl font-bold">Nueva orden</h3>
                <button onClick={() => setOpen(false)}><X size={20} /></button>
              </div>
              <form onSubmit={handleCreate} className="space-y-4">
                <select
                  required
                  value={form.equipmentId}
                  onChange={(event) => setForm({ ...form, equipmentId: event.target.value })}
                  className="w-full px-4 py-3 glass rounded-2xl text-sm text-white"
                >
                  <option className="bg-[#0f172a]" value="">Selecciona un equipo</option>
                  {equipment.map((item) => (
                    <option className="bg-[#0f172a]" key={item.id} value={item.id}>
                      {item.name} · {item.series}
                    </option>
                  ))}
                </select>
                <select
                  value={form.type}
                  onChange={(event) => setForm({ ...form, type: event.target.value as MaintenanceSchedule['type'] })}
                  className="w-full px-4 py-3 glass rounded-2xl text-sm text-white"
                >
                  <option className="bg-[#0f172a]" value="preventive">Preventivo</option>
                  <option className="bg-[#0f172a]" value="corrective">Correctivo</option>
                  <option className="bg-[#0f172a]" value="calibration">Calibración</option>
                </select>
                <input
                  type="date"
                  required
                  value={form.scheduledDate}
                  onChange={(event) => setForm({ ...form, scheduledDate: event.target.value })}
                  className="w-full px-4 py-3 glass rounded-2xl text-sm text-white"
                />
                <button className="w-full py-3 bg-blue-600 rounded-2xl font-bold">Guardar orden</button>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
