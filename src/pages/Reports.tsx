import React from 'react';
import { motion } from 'motion/react';
import { 
  FileText, 
  BarChart3, 
  PieChart as PieIcon, 
  Download, 
  Filter,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';

export default function Reports() {
  const reports = [
    { title: 'Informe de Gestión Mensual', type: 'Estadístico', date: '01 Abr 2026', size: '2.4 MB' },
    { title: 'Reporte de Mantenimientos Vencidos', type: 'Auditoría', date: '28 Mar 2026', size: '1.1 MB' },
    { title: 'Trazabilidad de Equipos de UCI', type: 'Técnico', date: '15 Mar 2026', size: '4.8 MB' },
    { title: 'Certificados de Calibración Q1', type: 'Legal', date: '10 Mar 2026', size: '15.2 MB' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Reportes y Auditoría</h2>
        <p className="text-sm text-[#8E9299]">Generación de informes inalterables para entes reguladores</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-[#141414] text-white p-8 rounded-3xl col-span-1 md:col-span-2 relative overflow-hidden">
          <div className="relative z-10">
            <h3 className="text-xl font-bold mb-2">Generar Nuevo Reporte</h3>
            <p className="text-white/60 text-sm mb-8 max-w-sm">
              Seleccione el tipo de informe y el rango de fechas para procesar los datos de trazabilidad.
            </p>
            <div className="flex flex-wrap gap-3">
              <button className="px-6 py-2 bg-white text-[#141414] rounded-xl text-sm font-bold hover:bg-white/90 transition-all">
                Mantenimiento Anual
              </button>
              <button className="px-6 py-2 bg-white/10 text-white rounded-xl text-sm font-bold hover:bg-white/20 transition-all border border-white/10">
                Indicadores KPI
              </button>
            </div>
          </div>
          <div className="absolute right-[-20px] bottom-[-20px] opacity-10 text-white">
            <BarChart3 size={200} />
          </div>
        </div>

        <div className="bg-white border border-[#E5E5E5] p-8 rounded-3xl flex flex-col items-center justify-center text-center">
          <div className="w-16 h-16 bg-green-50 text-green-600 rounded-full flex items-center justify-center mb-4">
            <CheckCircle2 size={32} />
          </div>
          <h4 className="font-bold mb-1">Estado de Auditoría</h4>
          <p className="text-xs text-[#8E9299] mb-4">98.5% de cumplimiento normativo este trimestre</p>
          <div className="w-full bg-gray-100 h-1 rounded-full overflow-hidden">
            <div className="bg-green-500 h-full w-[98.5%]" />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-[#E5E5E5] overflow-hidden">
        <div className="p-6 border-b border-[#E5E5E5] flex items-center justify-between">
          <h3 className="font-bold flex items-center gap-2">
            <FileText size={20} className="text-[#8E9299]" />
            Repositorio de Documentos
          </h3>
          <button className="p-2 hover:bg-gray-50 rounded-lg">
            <Filter size={18} className="text-[#8E9299]" />
          </button>
        </div>
        <div className="divide-y divide-[#F5F5F5]">
          {reports.map((report, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: i * 0.1 }}
              className="p-6 flex items-center justify-between hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center gap-4">
                 <div className="p-3 bg-red-50 text-red-500 rounded-xl">
                   <FileText size={20} />
                 </div>
                 <div>
                   <p className="text-sm font-bold">{report.title}</p>
                   <p className="text-[10px] text-[#8E9299] uppercase tracking-widest">{report.type} • {report.date}</p>
                 </div>
              </div>
              <div className="flex items-center gap-6">
                <span className="text-xs text-[#8E9299] font-mono">{report.size}</span>
                <button className="p-2 border border-[#E5E5E5] rounded-xl hover:bg-white hover:border-[#141414] transition-all">
                  <Download size={18} />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      <div className="p-8 bg-red-50 border border-red-100 rounded-3xl flex items-start gap-6">
        <div className="p-3 bg-white rounded-2xl text-red-500 shadow-sm">
          <AlertTriangle size={24} />
        </div>
        <div>
          <h3 className="text-red-900 font-bold mb-1">Acción Requerida</h3>
          <p className="text-sm text-red-800 leading-relaxed max-w-2xl">
            Se han detectado 3 equipos con mantenimiento preventivo vencido hace más de 15 días. Es necesario generar una alerta de seguridad del paciente y programar intervención inmediata para cumplir con la trazabilidad normativa.
          </p>
          <button className="mt-4 px-6 py-2 bg-red-600 text-white rounded-xl text-xs font-bold hover:bg-red-700 transition-colors">
            Gestionar Alertas
          </button>
        </div>
      </div>
    </div>
  );
}
