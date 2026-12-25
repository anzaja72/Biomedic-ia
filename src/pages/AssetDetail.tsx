import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, FileDown, History, MapPin, AlertTriangle } from 'lucide-react';
import { Equipment, MaintenanceRecord, MaintenanceSchedule } from '../types';
import { format } from 'date-fns';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { getEquipment, listRecords, listSchedules, updateEquipment } from '../lib/dataStore';
import { statusLabel, typeLabel } from '../lib/labels';
import { useAgent } from '../context/AgentContext';

export default function AssetDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { dataVersion, bumpData, send } = useAgent();
  const [asset, setAsset] = useState<Equipment | null>(null);
  const [records, setRecords] = useState<MaintenanceRecord[]>([]);
  const [schedules, setSchedules] = useState<MaintenanceSchedule[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      if (!id) return;
      try {
        const [found, history, jobs] = await Promise.all([
          getEquipment(id),
          listRecords(id),
          listSchedules(),
        ]);
        setAsset(found);
        setRecords(history);
        setSchedules(jobs.filter((item) => item.equipmentId === id));
      } catch (error) {
        console.error('Error fetching detail:', error);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [id, dataVersion]);

  const generatePDF = () => {
    if (!asset) return;
    const doc = new jsPDF() as any;
    doc.setFontSize(18);
    doc.text('Hoja de vida biomédica', 105, 20, { align: 'center' });
    doc.setFontSize(10);
    doc.text(`Generado el: ${format(new Date(), 'dd/MM/yyyy HH:mm')}`, 105, 28, { align: 'center' });
    autoTable(doc, {
      startY: 40,
      head: [['Campo', 'Valor']],
      body: [
        ['Nombre', asset.name],
        ['Marca', asset.brand],
        ['Modelo', asset.model],
        ['Serie', asset.series],
        ['Ubicación', asset.location],
        ['Estado', statusLabel(asset.status)],
        ['Tipo', asset.equipmentType],
      ],
    });
    autoTable(doc, {
      startY: (doc as any).lastAutoTable.finalY + 12,
      head: [['Fecha', 'Técnico', 'Notas']],
      body: records.map((record) => [
        record.date?.slice(0, 10) || '',
        record.techName,
        record.notes || '',
      ]),
    });
    doc.save(`HV_${asset.series}.pdf`);
  };

  const changeStatus = async (status: Equipment['status']) => {
    if (!asset) return;
    await updateEquipment(asset.id, { status });
    bumpData();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-10 h-10 border-4 border-white/10 border-t-blue-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (!asset) {
    return <div className="text-white text-center py-20 font-bold glass">No se encontró el equipo.</div>;
  }

  const nextJob = schedules.find((item) => item.status === 'pending' || item.status === 'overdue');

  return (
    <div className="space-y-8 animate-in pb-12">
      <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-slate-400 hover:text-white font-bold text-sm"
        >
          <ArrowLeft size={16} className="text-blue-500" /> Volver al inventario
        </button>
        <div className="flex flex-wrap gap-3">
          <button onClick={generatePDF} className="flex items-center gap-2 px-5 py-2.5 glass text-sm font-bold">
            <FileDown size={16} /> Exportar hoja de vida
          </button>
          <button
            onClick={() => send(`Programa un mantenimiento preventivo para ${asset.name} serie ${asset.series}`)}
            className="px-5 py-2.5 bg-blue-600 text-white rounded-2xl text-sm font-bold"
          >
            Programar mantenimiento
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 glass p-8">
          <div className="flex justify-between items-start mb-8">
            <div>
              <p className="text-xs uppercase tracking-widest text-blue-400 font-bold mb-2">Ficha del equipo</p>
              <h1 className="text-3xl font-bold text-white">{asset.name}</h1>
            </div>
            <span className="px-3 py-1 rounded-xl text-xs font-bold bg-white/5 border border-white/10">
              {statusLabel(asset.status)}
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              ['Marca', asset.brand],
              ['Modelo', asset.model],
              ['Serie', asset.series],
              ['Ubicación', asset.location],
              ['Tipo', asset.equipmentType],
              ['Último mantenimiento', asset.lastMaintenanceDate?.slice(0, 10) || 'Sin registro'],
            ].map(([label, value]) => (
              <div key={label} className="border-b border-white/5 pb-3">
                <p className="text-xs text-slate-500 uppercase font-bold">{label}</p>
                <p className="text-white font-semibold mt-1">{value}</p>
              </div>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap gap-2">
            <button onClick={() => changeStatus('operational')} className="px-4 py-2 rounded-xl bg-green-500/10 text-green-400 text-sm font-bold">
              Marcar operativo
            </button>
            <button onClick={() => changeStatus('maintenance')} className="px-4 py-2 rounded-xl bg-amber-500/10 text-amber-400 text-sm font-bold">
              En mantenimiento
            </button>
            <button onClick={() => changeStatus('out_of_service')} className="px-4 py-2 rounded-xl bg-red-500/10 text-red-400 text-sm font-bold">
              Fuera de servicio
            </button>
          </div>
        </div>

        <div className="space-y-6">
          <div className="glass p-6">
            <h3 className="text-sm font-bold mb-4 flex items-center gap-2">
              <History size={16} className="text-blue-400" /> Historial
            </h3>
            <div className="space-y-4">
              {records.length === 0 && schedules.length === 0 ? (
                <p className="text-sm text-slate-400">Todavía no hay intervenciones registradas.</p>
              ) : (
                <>
                  {nextJob && (
                    <div className="rounded-2xl bg-white/5 p-4">
                      <p className="text-xs text-amber-400 font-bold">Próxima orden</p>
                      <p className="text-white font-semibold">{typeLabel(nextJob.type)}</p>
                      <p className="text-xs text-slate-400">{nextJob.scheduledDate.slice(0, 10)} · {statusLabel(nextJob.status)}</p>
                    </div>
                  )}
                  {records.map((record) => (
                    <div key={record.id} className="rounded-2xl bg-white/5 p-4">
                      <p className="text-white font-semibold">{record.techName}</p>
                      <p className="text-xs text-slate-400">{record.date.slice(0, 10)}</p>
                      <p className="text-sm text-slate-300 mt-2">{record.notes || 'Sin observaciones'}</p>
                    </div>
                  ))}
                </>
              )}
            </div>
          </div>

          {asset.status !== 'operational' && (
            <div className="glass bg-amber-500/5 p-6 border-amber-500/10">
              <div className="flex items-center gap-3 text-amber-400 mb-3">
                <AlertTriangle size={18} />
                <h4 className="text-sm font-bold">Requiere atención</h4>
              </div>
              <p className="text-sm text-slate-300">
                Este equipo no está operativo. Revisa la orden abierta o pide al asistente que programe la intervención.
              </p>
            </div>
          )}

          <div className="glass p-6 flex items-center gap-3 text-slate-300">
            <MapPin size={16} className="text-blue-400" />
            {asset.location}
          </div>
        </div>
      </div>
    </div>
  );
}
