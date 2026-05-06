import React, { useState, useEffect } from 'react';
import { collection, query, getDocs, where, orderBy, limit } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { motion } from 'motion/react';
import { 
  Box, 
  Activity, 
  AlertCircle, 
  CheckCircle2, 
  Calendar,
  Clock,
  ArrowRight,
  TrendingUp,
  FileText
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell,
  PieChart,
  Pie
} from 'recharts';
import { Equipment, MaintenanceSchedule } from '../types';

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalAssets: 0,
    operational: 0,
    maintenance: 0,
    outOfService: 0,
    overdue: 0,
    upcoming: 0
  });
  const [recentActivities, setRecentActivities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const assetsSnap = await getDocs(collection(db, 'equipment')).catch(e => handleFirestoreError(e, OperationType.GET, 'equipment'));
        const assets = assetsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Equipment));
        
        const scheduleSnap = await getDocs(collection(db, 'maintenance_schedules')).catch(e => handleFirestoreError(e, OperationType.GET, 'maintenance_schedules'));
        const schedules = scheduleSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as MaintenanceSchedule));

        setStats({
          totalAssets: assets.length,
          operational: assets.filter(a => a.status === 'operational').length,
          maintenance: assets.filter(a => a.status === 'maintenance').length,
          outOfService: assets.filter(a => a.status === 'out_of_service').length,
          overdue: schedules.filter(s => s.status === 'overdue').length,
          upcoming: schedules.filter(s => s.status === 'pending').length
        });

        // For demo, recent activity could be dummy or from a collection
        setRecentActivities([
          { id: 1, type: 'maintenance', title: 'Mantenimiento Preventivo', equipment: 'Monitor de Signos Vitales', tech: 'Juan Pérez', time: 'hace 2 horas', status: 'completed' },
          { id: 2, type: 'alert', title: 'Equipo Fuera de Servicio', equipment: 'Desfibrilador Zoll R', tech: 'Maria Garcia', time: 'hace 5 horas', status: 'critical' },
          { id: 3, type: 'training', title: 'Capacitación Ventilación Mecánica', equipment: 'UCI Adultos', tech: 'Biomedcentral', time: 'ayer', status: 'scheduled' },
        ]);

      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const chartData = [
    { name: 'Operativos', value: stats.operational, color: '#22c55e' },
    { name: 'Mantenimiento', value: stats.maintenance, color: '#f59e0b' },
    { name: 'Fuera de Servicio', value: stats.outOfService, color: '#ef4444' },
  ];

  const maintenanceData = [
    { month: 'Ene', completed: 12, pending: 2 },
    { month: 'Feb', completed: 15, pending: 5 },
    { month: 'Mar', completed: 10, pending: 8 },
    { month: 'Abr', completed: 18, pending: 3 },
    { month: 'May', completed: 20, pending: 6 },
  ];

  if (loading) return (
    <div className="flex items-center justify-center min-h-[400px]">
      <div className="w-10 h-10 border-4 border-white/10 border-t-blue-500 rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="space-y-8 animate-in">
      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-[10px] uppercase tracking-[0.3em] font-bold text-blue-400">Panel Central de Operaciones</span>
          <h2 className="text-3xl font-bold tracking-tight text-white mt-1">Dashboard <span className="font-light text-slate-400">Biomédico</span></h2>
        </div>
        <div className="flex gap-3">
          <Link to="/assets" className="flex items-center gap-2 px-6 py-2.5 glass text-sm font-semibold hover:bg-white/10 transition-all">
            Inventario
          </Link>
          <Link to="/maintenance" className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-2xl text-sm font-bold transition-all shadow-[0_0_20px_rgba(37,99,235,0.3)]">
            Nueva Orden
          </Link>
        </div>
      </div>

      {/* Quick Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Equipos Totales', value: stats.totalAssets, icon: Box, color: 'text-blue-400', glow: 'shadow-[0_0_15px_rgba(37,99,235,0.2)]' },
          { label: 'Operativos', value: stats.operational, icon: CheckCircle2, color: 'text-green-400', glow: 'shadow-[0_0_15px_rgba(34,197,94,0.2)]' },
          { label: 'Vencidos', value: stats.overdue, icon: AlertCircle, color: 'text-red-400', glow: 'shadow-[0_0_15px_rgba(239,68,68,0.2)]' },
          { label: 'Próximos', value: stats.upcoming, icon: Clock, color: 'text-amber-400', glow: 'shadow-[0_0_15px_rgba(245,158,11,0.2)]' },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className={`glass p-6 flex items-center gap-5 relative overflow-hidden group hover:bg-white/[0.07] transition-all`}
          >
            <div className={`p-4 rounded-2xl bg-white/5 ${stat.color} ${stat.glow} transition-all group-hover:scale-110`}>
              <stat.icon size={24} />
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-1.5">{stat.label}</p>
              <p className="text-2xl font-bold text-white">{stat.value}</p>
            </div>
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/[0.02] rounded-full -mr-16 -mt-16 transition-all group-hover:scale-150" />
          </motion.div>
        ))}
      </div>

      {/* Main Content Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Charts */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass p-8">
            <h3 className="text-lg font-bold mb-8 flex items-center gap-3">
              <div className="w-1.5 h-6 bg-blue-600 rounded-full" />
              Rendimiento de Mantenimiento
            </h3>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={maintenanceData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                  <XAxis 
                    dataKey="month" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 11, fill: '#64748b', fontWeight: 600 }} 
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 11, fill: '#64748b', fontWeight: 600 }} 
                  />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', backdropFilter: 'blur(10px)' }}
                    itemStyle={{ fontSize: '12px' }}
                  />
                  <Bar dataKey="completed" fill="#3b82f6" radius={[6, 6, 0, 0]} name="Completados" barSize={32} />
                  <Bar dataKey="pending" fill="rgba(255,255,255,0.1)" radius={[6, 6, 0, 0]} name="Pendientes" barSize={32} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             <div className="glass p-8">
                <h3 className="text-lg font-bold mb-6 flex items-center gap-3 italic font-serif">
                   <div className="w-1.5 h-6 bg-green-500 rounded-full" />
                   Estado de Activos
                </h3>
                <div className="h-[200px] w-full flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={chartData}
                        innerRadius={65}
                        outerRadius={85}
                        paddingAngle={8}
                        dataKey="value"
                        stroke="none"
                      >
                        {chartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', backdropFilter: 'blur(10px)' }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="mt-8 grid grid-cols-1 gap-2">
                  {chartData.map((d) => (
                    <div key={d.name} className="flex items-center justify-between p-3 rounded-xl bg-white/[0.03] border border-white/5 transition-hover hover:bg-white/[0.05]">
                      <div className="flex items-center gap-3">
                        <div className="w-2.5 h-2.5 rounded-full shadow-[0_0_8px_rgba(255,255,255,0.3)]" style={{ backgroundColor: d.color }} />
                        <span className="text-xs font-bold text-slate-300">{d.name}</span>
                      </div>
                      <span className="text-sm font-bold text-white">{d.value}</span>
                    </div>
                  ))}
                </div>
             </div>

             <div className="glass p-8 flex flex-col">
                <h3 className="text-lg font-bold mb-8 flex items-center gap-3">
                   <div className="w-1.5 h-6 bg-red-500 rounded-full" />
                   Vencimientos
                </h3>
                <div className="space-y-4 flex-1">
                  {[1, 2, 3].map((_, i) => (
                    <div key={i} className="flex items-start gap-4 p-4 glass bg-white/[0.02] hover:bg-white/[0.05] transition-all">
                      <div className="mt-0.5 p-2.5 bg-red-500/10 border border-red-500/20 rounded-xl">
                        <Calendar size={18} className="text-red-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-white truncate">Bomba de Infusión Alaris</p>
                        <p className="text-[10px] text-slate-400 uppercase tracking-wider font-bold">BI-UCI-0#{i+1} • 05 May</p>
                      </div>
                    </div>
                  ))}
                </div>
                <button className="w-full mt-6 py-3 text-xs font-bold text-slate-300 hover:text-white border-t border-white/10 pt-6 flex items-center justify-center gap-3 transition-colors">
                  Ver Proyecciones <ArrowRight size={14} className="text-blue-400" />
                </button>
             </div>
          </div>
        </div>

        {/* Right Column: Activity Feed */}
        <div className="glass p-8 flex flex-col h-full">
           <h3 className="text-lg font-bold mb-8 flex items-center gap-3">
              <div className="w-1.5 h-6 bg-amber-500 rounded-full" />
              Bitácora de Intervenciones
           </h3>
           <div className="space-y-8 flex-1 overflow-y-auto pr-2 custom-scrollbar">
              {recentActivities.map((activity, i) => (
                <div key={activity.id} className="relative flex gap-5">
                  {i !== recentActivities.length - 1 && (
                    <div className="absolute left-5 top-10 bottom-0 w-[1px] bg-white/10" />
                  )}
                  <div className={`relative z-10 w-10 h-10 rounded-2xl flex items-center justify-center border border-white/10 ${
                    activity.type === 'maintenance' ? 'bg-green-500/10 text-green-400 border-green-500/20 shadow-[0_0_10px_rgba(34,197,94,0.1)]' : 
                    activity.type === 'alert' ? 'bg-red-500/10 text-red-500 border-red-500/20 shadow-[0_0_10px_rgba(239,68,68,0.1)]' : 
                    'bg-blue-500/10 text-blue-400 border-blue-500/20 shadow-[0_0_10px_rgba(59,130,246,0.1)]'
                  }`}>
                    {activity.type === 'maintenance' ? <CheckCircle2 size={18} /> : 
                     activity.type === 'alert' ? <AlertCircle size={18} /> : 
                     <BookOpen size={18} />}
                  </div>
                  <div className="flex-1 pb-10">
                    <div className="flex items-center justify-between mb-1.5">
                      <p className="text-sm font-bold text-white">{activity.title}</p>
                      <span className="text-[9px] text-slate-500 font-bold uppercase tracking-widest">{activity.time}</span>
                    </div>
                    <p className="text-xs text-slate-400 mb-4">{activity.equipment}</p>
                    <div className="flex items-center gap-2.5 px-3 py-1.5 bg-white/5 border border-white/5 rounded-full w-fit">
                      <div className="w-5 h-5 rounded-full bg-blue-600 flex items-center justify-center text-[10px] font-bold text-white">
                        {activity.tech[0]}
                      </div>
                      <span className="text-[10px] font-bold text-slate-300 uppercase tracking-wider">{activity.tech}</span>
                    </div>
                  </div>
                </div>
              ))}
           </div>
           
           <div className="mt-8 p-6 glass bg-white/[0.03] border border-white/5 flex items-center gap-5 group hover:bg-white/[0.06] transition-all">
              <div className="p-3 bg-blue-600 rounded-2xl text-white shadow-[0_0_15px_rgba(37,99,235,0.4)] group-hover:scale-110 transition-transform">
                <FileText size={20} />
              </div>
              <div className="flex-1">
                <p className="text-xs font-bold text-white mb-1 uppercase tracking-widest">Cumplimiento Mensual</p>
                <p className="text-[10px] text-slate-400 font-bold">85% de KPI alcanzado</p>
                <div className="w-full h-1.5 bg-white/5 rounded-full mt-3 overflow-hidden">
                   <div className="h-full bg-blue-500 w-[85%] shadow-[0_0_8px_rgba(59,130,246,0.5)]" />
                </div>
              </div>
              <div className="text-lg font-mono font-bold text-white">
                85%
              </div>
           </div>
        </div>
      </div>
    </div>
  );
}

// Missing imports in some files might need this
const BookOpen = ({ size, className }: { size?: number, className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={size || 24}
    height={size || 24}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
    <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
  </svg>
);
