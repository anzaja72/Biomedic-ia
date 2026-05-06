import React, { useState, useEffect } from 'react';
import { collection, query, getDocs, orderBy, where } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { motion } from 'motion/react';
import { 
  Calendar as CalendarIcon, 
  ChevronLeft, 
  ChevronRight, 
  Plus, 
  Clock, 
  CheckCircle2, 
  AlertCircle,
  Wrench,
  Search,
  Filter
} from 'lucide-react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isToday, addMonths, subMonths } from 'date-fns';
import { es } from 'date-fns/locale';
import { MaintenanceSchedule } from '../types';
import { Link } from 'react-router-dom';

export default function Maintenance() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [schedules, setSchedules] = useState<MaintenanceSchedule[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSchedules();
  }, [currentDate]);

  async function fetchSchedules() {
    setLoading(true);
    try {
      // For demo, we might fetch a range. Realistically we fetch per month or year.
      const q = query(collection(db, 'maintenance_schedules'));
      const snap = await getDocs(q).catch(e => handleFirestoreError(e, OperationType.LIST, 'maintenance_schedules'));
      const data = snap.docs.map(d => ({ id: d.id, ...d.data() } as MaintenanceSchedule));
      setSchedules(data);
    } catch (error) {
      console.error("Error fetching schedules:", error);
    } finally {
      setLoading(false);
    }
  }

  const nextMonth = () => setCurrentDate(addMonths(currentDate, 1));
  const prevMonth = () => setCurrentDate(subMonths(currentDate, 1));

  const getStatusIcon = (status: string) => {
    switch(status) {
      case 'completed': return <CheckCircle2 size={16} className="text-green-500" />;
      case 'overdue': return <AlertCircle size={16} className="text-red-500" />;
      case 'pending': return <Clock size={16} className="text-yellow-500" />;
      default: return <Wrench size={16} className="text-blue-500" />;
    }
  };

  const getStatusLabel = (status: string) => {
    switch(status) {
      case 'completed': return 'Realizado';
      case 'overdue': return 'Vencido';
      case 'pending': return 'Programado';
      default: return status;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Cronograma de Mantenimiento</h2>
          <p className="text-sm text-[#8E9299]">Planificación y seguimiento de intervenciones técnicas</p>
        </div>
        <div className="flex gap-2">
          <button className="flex items-center gap-2 px-4 py-2 border border-[#E5E5E5] bg-white rounded-lg text-sm font-semibold hover:bg-gray-50 transition-colors">
            Generar Cronograma Anual
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-[#141414] text-white rounded-lg text-sm font-semibold hover:bg-black transition-colors">
            <Plus size={18} /> Nueva Tarea
          </button>
        </div>
      </div>

      {/* Calendar Controls */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white p-4 rounded-2xl border border-[#E5E5E5] shadow-sm">
        <div className="flex items-center gap-4">
          <button onClick={prevMonth} className="p-2 hover:bg-gray-50 rounded-full transition-colors text-[#8E9299] hover:text-[#141414]">
            <ChevronLeft size={24} />
          </button>
          <div className="flex flex-col items-center min-w-[150px]">
             <span className="text-xs font-bold uppercase tracking-widest text-[#8E9299]">
               {format(currentDate, 'yyyy')}
             </span>
             <h3 className="text-lg font-bold capitalize">
               {format(currentDate, 'MMMM', { locale: es })}
             </h3>
          </div>
          <button onClick={nextMonth} className="p-2 hover:bg-gray-50 rounded-full transition-colors text-[#8E9299] hover:text-[#141414]">
            <ChevronRight size={24} />
          </button>
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto mt-4 md:mt-0">
           <div className="relative flex-1 md:w-64">
             <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8E9299]" />
             <input 
               type="text" 
               placeholder="Buscar equipo..." 
               className="w-full pl-10 pr-4 py-2 rounded-xl border border-[#E5E5E5] text-sm focus:outline-none focus:ring-2 focus:ring-black/5"
             />
           </div>
           <button className="p-2 border border-[#E5E5E5] rounded-xl text-[#8E9299] hover:bg-gray-50">
             <Filter size={20} />
           </button>
        </div>
      </div>

      {/* Tasks List */}
      <div className="grid grid-cols-1 gap-4">
        {loading ? (
          Array(4).fill(0).map((_, i) => (
            <div key={i} className="h-24 bg-white rounded-2xl border border-[#E5E5E5] animate-pulse" />
          ))
        ) : schedules.length > 0 ? (
          schedules.map((task, i) => (
            <motion.div
              key={task.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className="group bg-white p-1 rounded-2xl border border-[#E5E5E5] hover:border-[#141414] hover:shadow-lg hover:shadow-black/5 transition-all"
            >
              <div className="p-4 flex items-center gap-4">
                <div className="flex flex-col items-center justify-center w-16 h-16 rounded-xl bg-[#F5F5F5] group-hover:bg-[#141414] group-hover:text-white transition-colors">
                  <span className="text-[10px] font-bold uppercase">{format(new Date(task.scheduledDate), 'MMM')}</span>
                  <span className="text-xl font-bold">{format(new Date(task.scheduledDate), 'dd')}</span>
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                      task.type === 'preventive' ? 'bg-blue-50 text-blue-600' : 'bg-red-50 text-red-600'
                    }`}>
                      {task.type}
                    </span>
                    <span className="text-[10px] text-[#8E9299] flex items-center gap-1 italic">
                      {getStatusIcon(task.status)} {getStatusLabel(task.status)}
                    </span>
                  </div>
                  <h4 className="text-base font-bold truncate">Monitor Multiparámetros IntelliVue MP40</h4>
                  <p className="text-xs text-[#8E9299]">Ubicación: Unidad de Cuidados Intensivos • ID: MON-UCI-204</p>
                </div>

                <div className="hidden sm:flex flex-col items-end gap-2 pr-4 text-right">
                  <p className="text-xs font-bold text-[#141414]">Asignado a:</p>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-medium text-[#8E9299]">Ing. Carlos Ruiz</span>
                    <div className="w-6 h-6 rounded-full bg-[#E5E5E5] flex items-center justify-center text-[10px] font-bold">CR</div>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Link 
                    to={`/maintenance/run/${task.id}`}
                    className="p-3 bg-[#F5F5F5] hover:bg-[#141414] hover:text-white rounded-xl transition-all"
                    title="Ejecutar Mantenimiento"
                  >
                    <Wrench size={20} />
                  </Link>
                </div>
              </div>
            </motion.div>
          ))
        ) : (
          <div className="py-20 bg-white rounded-2xl border border-dashed border-[#E5E5E5] flex flex-col items-center justify-center text-center">
            <div className="p-4 bg-gray-50 rounded-full mb-4">
              <CalendarIcon size={32} className="text-[#8E9299]" />
            </div>
            <h3 className="text-lg font-bold">No hay tareas programadas</h3>
            <p className="text-[#8E9299] text-sm">Todo está al día para este mes.</p>
          </div>
        )}
      </div>
    </div>
  );
}
