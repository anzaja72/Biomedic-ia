import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc, collection, query, getDocs, updateDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { motion } from 'motion/react';
import { 
  ArrowLeft, 
  FileDown, 
  History, 
  Info, 
  MapPin, 
  Calendar, 
  AlertTriangle,
  CheckCircle2,
  Settings,
  ExternalLink,
  ShieldAlert
} from 'lucide-react';
import { Equipment, MaintenanceRecord } from '../types';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

export default function AssetDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [asset, setAsset] = useState<Equipment | null>(null);
  const [records, setRecords] = useState<MaintenanceRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      if (!id) return;
      try {
        const docRef = doc(db, 'equipment', id);
        const docSnap = await getDoc(docRef).catch(e => handleFirestoreError(e, OperationType.GET, `equipment/${id}`));
        if (docSnap.exists()) {
          setAsset({ id: docSnap.id, ...docSnap.data() } as Equipment);
        }

        const recordsSnap = await getDocs(collection(db, 'equipment', id, 'maintenance_records')).catch(e => handleFirestoreError(e, OperationType.LIST, `equipment/${id}/maintenance_records`));
        setRecords(recordsSnap.docs.map(d => ({ id: d.id, ...d.data() } as MaintenanceRecord)));
      } catch (error) {
        console.error("Error fetching detail:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [id]);

  const generatePDF = () => {
    if (!asset) return;
    const doc = new jsPDF() as any;
    
    // Header
    doc.setFontSize(22);
    doc.text('HOJA DE VIDA BIOMÉDICA', 105, 20, { align: 'center' });
    doc.setFontSize(10);
    doc.text(`Generado el: ${format(new Date(), 'dd/MM/yyyy HH:mm')}`, 105, 28, { align: 'center' });

    // Technical Data
    doc.autoTable({
      startY: 40,
      head: [['CAMPO', 'VALOR']],
      body: [
        ['Nombre', asset.name],
        ['Marca', asset.brand],
        ['Modelo', asset.model],
        ['Serie', asset.series],
        ['Ubicación', asset.location],
        ['Estado', asset.status.toUpperCase()],
        ['Tipo', asset.equipmentType],
      ],
      theme: 'striped',
      headStyles: { fillColor: [20, 20, 20] }
    });

    // History
    doc.text('HISTORIAL DE INTERVENCIONES', 14, (doc as any).lastAutoTable.finalY + 15);
    doc.autoTable({
      startY: (doc as any).lastAutoTable.finalY + 20,
      head: [['FECHA', 'TIPO', 'TÉCNICO', 'ESTADO']],
      body: records.map(r => [
        format(new Date(r.date), 'dd/MM/yyyy'),
        'Mantenimiento',
        r.techName,
        'Completado'
      ]),
      theme: 'grid',
      headStyles: { fillColor: [80, 80, 80] }
    });

    doc.save(`HV_${asset.series}.pdf`);
  };

  if (loading) return (
    <div className="flex items-center justify-center min-h-[400px]">
      <div className="w-10 h-10 border-4 border-white/10 border-t-blue-500 rounded-full animate-spin" />
    </div>
  );
  if (!asset) return <div className="text-white text-center py-20 font-bold glass">No se encontró el equipo o no tienes permisos de acceso</div>;

  return (
    <div className="space-y-8 animate-in pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
        <button 
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-slate-400 hover:text-white transition-all font-bold text-xs uppercase tracking-widest"
        >
          <ArrowLeft size={16} className="text-blue-500" /> Matriz de Inventario
        </button>
        <div className="flex gap-3">
          <button 
            onClick={generatePDF}
            className="flex items-center gap-2 px-6 py-2.5 glass bg-white/[0.03] text-xs font-bold uppercase tracking-widest hover:bg-white/[0.1] transition-all"
          >
            <FileDown size={16} /> Exportar HV
          </button>
          <button className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 text-white rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-blue-500 transition-all shadow-[0_0_20px_rgba(37,99,235,0.3)]">
            Acciones Técnicas
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Technical Sheet */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass overflow-hidden">
            <div className="p-10 bg-blue-600/10 border-b border-white/5 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/5 rounded-full -mr-32 -mt-32 blur-3xl" />
              <div className="flex justify-between items-start relative z-10">
                <div>
                  <span className="text-[10px] uppercase tracking-[0.3em] font-black text-blue-400 mb-2 block">Cédula Técnica del Activo</span>
                  <h1 className="text-4xl font-bold text-white tracking-tighter uppercase">{asset.name}</h1>
                </div>
                <div className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border ${
                  asset.status === 'operational' ? 'bg-green-500/10 text-green-400 border-green-500/20' : 
                  asset.status === 'maintenance' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' : 
                  'bg-red-500/10 text-red-400 border-red-500/20'
                }`}>
                  {asset.status.replace('_', ' ')}
                </div>
              </div>
            </div>
            
            <div className="p-10 grid grid-cols-1 md:grid-cols-2 gap-12 bg-white/[0.01]">
              <div className="space-y-8">
                <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-400 flex items-center gap-3">
                  <div className="p-1.5 bg-blue-500/10 rounded-lg"><Info size={14} /></div>
                  Ficha de Identificación
                </h3>
                <div className="space-y-6">
                  {[
                    { label: 'Fabricante / Marca', value: asset.brand },
                    { label: 'Referencia / Modelo', value: asset.model },
                    { label: 'Número de Serie', value: asset.series },
                    { label: 'ID Institucional', value: asset.id.slice(0, 10).toUpperCase() },
                  ].map(item => (
                    <div key={item.label} className="border-b border-white/[0.03] pb-3 group">
                      <p className="text-[9px] text-slate-500 uppercase font-black tracking-widest group-hover:text-blue-500 transition-colors">{item.label}</p>
                      <p className="text-base font-bold text-white mt-1">{item.value}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-8">
                <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-400 flex items-center gap-3">
                   <div className="p-1.5 bg-blue-500/10 rounded-lg"><MapPin size={14} /></div>
                   Control de Gestión
                </h3>
                <div className="space-y-6">
                  {[
                    { label: 'Servicio Destino', value: asset.location },
                    { label: 'Alta en Sistema', value: asset.acquisitionDate || 'Registro Original' },
                    { label: 'Riesgo Técnico', value: 'Clase IIb (Riesgo Alto)' },
                    { label: 'Ciclo Preventivo', value: 'Periodicidad Semestral' },
                  ].map(item => (
                    <div key={item.label} className="border-b border-white/[0.03] pb-3 group">
                      <p className="text-[9px] text-slate-500 uppercase font-black tracking-widest group-hover:text-blue-500 transition-colors">{item.label}</p>
                      <p className="text-base font-bold text-white mt-1">{item.value}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Guidelines / Manuals */}
          <div className="glass p-10 bg-white/[0.01]">
            <h3 className="text-[10px] font-black mb-8 uppercase tracking-[0.3em] text-slate-400 flex items-center gap-3">
              <ShieldAlert size={16} className="text-blue-500" /> 
              Biblioteca Técnica Vinculada
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <a 
                href={asset.technicalManualUrl || '#'} 
                target="_blank" rel="noreferrer"
                className="flex items-center gap-5 p-5 glass bg-white/[0.02] hover:bg-white/[0.05] transition-all group border-white/5"
              >
                <div className="p-3.5 bg-red-500/10 text-red-500 rounded-2xl group-hover:bg-red-500 group-hover:text-white transition-all shadow-[0_0_15px_rgba(239,68,68,0.1)] group-hover:shadow-[0_0_20px_rgba(239,68,68,0.3)]">
                  <FileDown size={20} />
                </div>
                <div>
                  <p className="text-sm font-bold text-white mb-0.5">Manual de Usuario</p>
                  <p className="text-[9px] text-slate-500 font-bold uppercase tracking-widest">Protocolo de Operación</p>
                </div>
              </a>
              <div className="flex items-center gap-5 p-5 glass bg-white/[0.02] hover:bg-white/[0.05] transition-all group border-white/5 cursor-pointer">
                <div className="p-3.5 bg-blue-500/10 text-blue-400 rounded-2xl group-hover:bg-blue-600 group-hover:text-white transition-all shadow-[0_0_15px_rgba(59,130,246,0.1)] group-hover:shadow-[0_0_20px_rgba(59,130,246,0.3)]">
                  <ExternalLink size={20} />
                </div>
                <div>
                  <p className="text-sm font-bold text-white mb-0.5">Ruta de Limpieza</p>
                  <p className="text-[9px] text-slate-500 font-bold uppercase tracking-widest">Bioseguridad COVID-19</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar: History and Timeline */}
        <div className="space-y-6">
          <div className="glass p-8 flex flex-col h-full bg-white/[0.01]">
            <h3 className="text-[10px] font-black mb-10 uppercase tracking-[0.3em] text-slate-400 flex items-center gap-3">
              <History size={16} className="text-blue-500" />
              Timeline de Mantenimiento
            </h3>
            <div className="space-y-10 relative flex-1">
              <div className="absolute left-4 top-0 bottom-0 w-[1px] bg-white/5" />
              
              <div className="relative pl-12 group transition-all hover:translate-x-1">
                <div className="absolute left-[7px] top-0 w-[18px] h-[18px] rounded-full bg-green-500 border-4 border-[#0f172a] shadow-[0_0_15px_rgba(34,197,94,0.4)] transition-all group-hover:scale-125" />
                <p className="text-[9px] font-black text-green-400 uppercase tracking-widest mb-1 italic">Intervención Finalizada</p>
                <p className="text-sm font-bold text-white leading-tight">Mantenimiento Preventivo</p>
                <p className="text-[10px] text-slate-500 font-bold uppercase mt-1">15 Mar 2026 • OT-4521</p>
              </div>

              <div className="relative pl-12 group transition-all hover:translate-x-1">
                <div className="absolute left-[7px] top-0 w-[18px] h-[18px] rounded-full bg-blue-500 border-4 border-[#0f172a] shadow-[0_0_15px_rgba(59,130,246,0.4)] transition-all group-hover:scale-125" />
                <p className="text-[9px] font-black text-blue-400 uppercase tracking-widest mb-1 italic">Próximo Hito</p>
                <p className="text-sm font-bold text-white leading-tight">Calificación de Desempeño</p>
                <p className="text-[10px] text-slate-500 font-bold uppercase mt-1">15 Jun 2026 • Ventana -43d</p>
              </div>

              <div className="relative pl-12 opacity-30 group transition-all hover:translate-x-1">
                <div className="absolute left-[7px] top-0 w-[18px] h-[18px] rounded-full bg-slate-700 border-4 border-[#0f172a] group-hover:scale-125" />
                <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1 italic">Proyectado</p>
                <p className="text-sm font-bold text-slate-300 leading-tight">Aseguramiento Metrológico</p>
                <p className="text-[10px] text-slate-600 font-bold uppercase mt-1">15 Sep 2026</p>
              </div>
            </div>
            <button className="w-full mt-12 py-4 glass bg-white/5 font-black text-[10px] uppercase tracking-[0.3em] text-slate-400 hover:text-white hover:bg-white/10 transition-all border-none">
              Historial de Trazabilidad
            </button>
          </div>

          <div className="glass bg-amber-500/5 p-8 border-amber-500/10 group transition-all hover:bg-amber-500/[0.08]">
            <div className="flex items-center gap-4 mb-5 text-amber-400">
              <div className="p-2.5 bg-amber-500/10 rounded-2xl shadow-[0_0_15px_rgba(245,158,11,0.1)] group-hover:scale-110 transition-transform">
                <AlertTriangle size={20} />
              </div>
              <h4 className="text-xs font-black uppercase tracking-widest">Alerta de Seguridad</h4>
            </div>
            <p className="text-sm text-slate-300 leading-relaxed font-medium">
              Vencimiento de accesorios detectado. Favor remitir orden de reposición de insumos críticos antes de la próxima intervención.
            </p>
            <button className="mt-6 text-[10px] font-black uppercase tracking-widest text-amber-500 hover:text-amber-400 transition-colors flex items-center gap-2">
              Ver Insumos Requeridos <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
