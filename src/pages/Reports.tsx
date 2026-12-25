import React, { useEffect, useState } from 'react';
import { FileText, Download, AlertTriangle } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { listEquipment, listSchedules } from '../lib/dataStore';
import { Equipment, MaintenanceSchedule } from '../types';
import { statusLabel, typeLabel } from '../lib/labels';
import { useAgent } from '../context/AgentContext';

export default function Reports() {
  const { dataVersion, send } = useAgent();
  const [equipment, setEquipment] = useState<Equipment[]>([]);
  const [schedules, setSchedules] = useState<MaintenanceSchedule[]>([]);

  useEffect(() => {
    Promise.all([listEquipment(), listSchedules()]).then(([assets, jobs]) => {
      setEquipment(assets);
      setSchedules(jobs);
    });
  }, [dataVersion]);

  const overdue = schedules.filter((item) => item.status === 'overdue');
  const completed = schedules.filter((item) => item.status === 'completed').length;
  const compliance = schedules.length ? Math.round((completed / schedules.length) * 100) : 100;

  const download = (kind: 'management' | 'inventory' | 'overdue') => {
    const doc = new jsPDF() as any;
    doc.setFontSize(16);
    const title =
      kind === 'inventory' ? 'Inventario biomédico' : kind === 'overdue' ? 'Mantenimientos vencidos' : 'Informe de gestión';
    doc.text(title, 14, 18);

    if (kind === 'inventory') {
      autoTable(doc, {
        startY: 26,
        head: [['Equipo', 'Serie', 'Ubicación', 'Estado']],
        body: equipment.map((item) => [item.name, item.series, item.location, statusLabel(item.status)]),
      });
    } else if (kind === 'overdue') {
      autoTable(doc, {
        startY: 26,
        head: [['Equipo', 'Tipo', 'Fecha']],
        body: overdue.map((item) => [
          item.equipmentName || item.equipmentId,
          typeLabel(item.type),
          item.scheduledDate.slice(0, 10),
        ]),
      });
    } else {
      autoTable(doc, {
        startY: 26,
        head: [['Indicador', 'Valor']],
        body: [
          ['Equipos', String(equipment.length)],
          ['Operativos', String(equipment.filter((item) => item.status === 'operational').length)],
          ['Fuera de servicio', String(equipment.filter((item) => item.status === 'out_of_service').length)],
          ['Órdenes realizadas', String(completed)],
          ['Órdenes vencidas', String(overdue.length)],
          ['Cumplimiento', `${compliance}%`],
        ],
      });
    }
    doc.save(`${kind}.pdf`);
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Reportes</h2>
        <p className="text-sm text-slate-400">Genera informes con los datos actuales del servicio.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass p-8 md:col-span-2">
          <h3 className="text-xl font-bold mb-2">Descargar informe</h3>
          <p className="text-slate-400 text-sm mb-6">Elige el tipo de reporte o pídeselo al asistente.</p>
          <div className="flex flex-wrap gap-3">
            <button onClick={() => download('management')} className="px-5 py-2 bg-blue-600 rounded-xl text-sm font-bold">Gestión</button>
            <button onClick={() => download('inventory')} className="px-5 py-2 glass text-sm font-bold">Inventario</button>
            <button onClick={() => download('overdue')} className="px-5 py-2 glass text-sm font-bold">Vencidos</button>
            <button onClick={() => send('Arma un informe de gestión')} className="px-5 py-2 glass text-sm font-bold">Pedir al asistente</button>
          </div>
        </div>
        <div className="glass p-8 text-center">
          <p className="text-sm text-slate-400 mb-2">Cumplimiento de órdenes</p>
          <p className="text-4xl font-bold">{compliance}%</p>
          <p className="text-xs text-slate-500 mt-2">{completed} de {schedules.length} realizadas</p>
        </div>
      </div>

      <div className="glass overflow-hidden">
        <div className="p-6 border-b border-white/10 flex items-center gap-2 font-bold">
          <FileText size={18} /> Informes disponibles
        </div>
        {[
          { title: 'Informe de gestión', action: () => download('management') },
          { title: 'Inventario completo', action: () => download('inventory') },
          { title: 'Mantenimientos vencidos', action: () => download('overdue') },
        ].map((report) => (
          <div key={report.title} className="p-5 flex items-center justify-between border-b border-white/5">
            <p className="text-sm font-bold">{report.title}</p>
            <button onClick={report.action} className="p-2 glass">
              <Download size={16} />
            </button>
          </div>
        ))}
      </div>

      {overdue.length > 0 && (
        <div className="glass bg-red-500/5 border-red-500/20 p-6 flex items-start gap-4">
          <AlertTriangle className="text-red-400" />
          <div>
            <h3 className="font-bold mb-1">Hay {overdue.length} mantenimiento(s) vencido(s)</h3>
            <p className="text-sm text-slate-300">Atiéndelos desde el cronograma o pide al asistente que te liste los equipos.</p>
          </div>
        </div>
      )}
    </div>
  );
}
