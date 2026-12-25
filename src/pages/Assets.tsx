import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Search, MapPin, Activity, Tag, X, ChevronRight, Stethoscope } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Equipment } from '../types';
import { createEquipment, findEquipment, listEquipment } from '../lib/dataStore';
import { statusLabel } from '../lib/labels';
import { useAgent } from '../context/AgentContext';

export default function Assets() {
  const { dataVersion, bumpData, send } = useAgent();
  const [assets, setAssets] = useState<Equipment[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [newAsset, setNewAsset] = useState<Partial<Equipment>>({
    status: 'operational',
    equipmentType: 'Biomédico',
  });

  useEffect(() => {
    fetchAssets();
  }, [dataVersion]);

  async function fetchAssets() {
    try {
      setAssets(await listEquipment());
    } catch (error) {
      console.error('Error fetching assets:', error);
    } finally {
      setLoading(false);
    }
  }

  const handleAddAsset = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!newAsset.name || !newAsset.brand || !newAsset.model || !newAsset.series || !newAsset.location) return;
    setSaving(true);
    try {
      await createEquipment({
        name: newAsset.name,
        brand: newAsset.brand,
        model: newAsset.model,
        series: newAsset.series,
        location: newAsset.location,
        status: newAsset.status || 'operational',
        equipmentType: newAsset.equipmentType || 'Biomédico',
        acquisitionDate: new Date().toISOString().slice(0, 10),
      });
      setIsModalOpen(false);
      setNewAsset({ status: 'operational', equipmentType: 'Biomédico' });
      bumpData();
    } catch (error) {
      console.error('Error adding asset:', error);
    } finally {
      setSaving(false);
    }
  };

  const filteredAssets = findEquipment(assets, searchTerm).filter((asset) =>
    statusFilter === 'all' ? true : asset.status === statusFilter
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'operational':
        return 'bg-green-500/10 text-green-400 border-green-500/20';
      case 'maintenance':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
      case 'out_of_service':
        return 'bg-red-500/10 text-red-400 border-red-500/20';
      default:
        return 'bg-slate-500/10 text-slate-400 border-slate-500/20';
    }
  };

  return (
    <div className="space-y-8 animate-in h-full">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-white">Inventario</h2>
          <p className="text-sm text-slate-400">Busca un equipo o pide al asistente que lo registre.</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => send('Quiero registrar un equipo nuevo')}
            className="px-4 py-2.5 glass text-sm font-bold"
          >
            Pedir al asistente
          </button>
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center justify-center gap-2 px-6 py-2.5 bg-blue-600 text-white rounded-2xl text-sm font-bold hover:bg-blue-500"
          >
            <Plus size={18} /> Registrar equipo
          </button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
          <input
            type="text"
            placeholder="Buscar por nombre, serie, marca o ubicación..."
            className="w-full pl-12 pr-4 py-3 glass bg-white/[0.03] border-white/10 rounded-2xl text-sm text-white focus:outline-none"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
        </div>
        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          className="px-4 py-3 glass bg-white/[0.03] rounded-2xl text-sm text-white"
        >
          <option className="bg-[#0f172a]" value="all">Todos los estados</option>
          <option className="bg-[#0f172a]" value="operational">Operativos</option>
          <option className="bg-[#0f172a]" value="maintenance">En mantenimiento</option>
          <option className="bg-[#0f172a]" value="out_of_service">Fuera de servicio</option>
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pb-4">
        {loading ? (
          Array(6)
            .fill(0)
            .map((_, index) => <div key={index} className="glass m-0 p-6 animate-pulse h-56 bg-white/[0.02]" />)
        ) : filteredAssets.length > 0 ? (
          filteredAssets.map((asset) => (
            <Link
              key={asset.id}
              to={`/assets/${asset.id}`}
              className="group glass p-6 hover:bg-white/[0.07] hover:border-blue-500/30 transition-all flex flex-col h-full"
            >
              <div className="flex justify-between items-start mb-6">
                <div className="p-3.5 rounded-2xl bg-white/5 text-slate-400 group-hover:bg-blue-600 group-hover:text-white">
                  <Stethoscope size={18} />
                </div>
                <div className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider border ${getStatusColor(asset.status)}`}>
                  {statusLabel(asset.status)}
                </div>
              </div>
              <h3 className="text-lg font-bold text-white truncate mb-1">{asset.name}</h3>
              <p className="text-xs text-slate-400 font-bold flex items-center gap-1.5 mb-6">
                <Tag size={12} className="text-blue-500" /> {asset.brand} · {asset.model}
              </p>
              <div className="space-y-2.5 mt-auto">
                <div className="flex items-center gap-3 text-xs font-semibold text-slate-400">
                  <MapPin size={14} />
                  <span>{asset.location}</span>
                </div>
                <div className="flex items-center gap-3 text-xs font-semibold text-slate-400">
                  <Activity size={14} />
                  <span>Serie {asset.series}</span>
                </div>
              </div>
              <div className="mt-6 pt-4 border-t border-white/5 flex items-center justify-between">
                <span className="text-xs text-slate-500">
                  Último mantenimiento: {asset.lastMaintenanceDate?.slice(0, 10) || 'Sin registro'}
                </span>
                <ChevronRight size={16} className="text-slate-600 group-hover:text-blue-400" />
              </div>
            </Link>
          ))
        ) : (
          <div className="col-span-full py-24 glass border-dashed bg-transparent flex flex-col items-center justify-center text-center">
            <Search size={40} className="text-slate-600 mb-4" />
            <h3 className="text-xl font-bold text-white">No hay equipos con esa búsqueda</h3>
            <p className="text-slate-500 text-sm mt-2">Prueba otro filtro o registra un equipo nuevo.</p>
          </div>
        )}
      </div>

      <AnimatePresence>
        {isModalOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="fixed inset-0 bg-black/70 backdrop-blur-md z-50"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              className="fixed left-1/2 top-1/2 z-[60] max-h-[90vh] w-[calc(100%-2rem)] max-w-2xl -translate-x-1/2 -translate-y-1/2 glass bg-[#0f172a]/95 p-8 overflow-y-auto"
            >
              <div className="flex justify-between items-start mb-8">
                <div>
                  <h3 className="text-2xl font-bold text-white">Nuevo equipo</h3>
                  <p className="text-sm text-slate-400 mt-1">Completa los datos básicos de la hoja de vida.</p>
                </div>
                <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-white/5 rounded-xl">
                  <X size={24} className="text-slate-500" />
                </button>
              </div>

              <form onSubmit={handleAddAsset} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[
                    { label: 'Nombre', key: 'name', placeholder: 'Monitor de signos vitales' },
                    { label: 'Marca', key: 'brand', placeholder: 'Mindray' },
                    { label: 'Modelo', key: 'model', placeholder: 'uMEC 10' },
                    { label: 'Serie', key: 'series', placeholder: 'SN123456' },
                    { label: 'Ubicación', key: 'location', placeholder: 'UCI Adultos' },
                  ].map((field) => (
                    <div key={field.key} className="space-y-2">
                      <label className="text-xs font-bold uppercase text-slate-500">{field.label}</label>
                      <input
                        required
                        placeholder={field.placeholder}
                        className="w-full px-4 py-3 glass bg-white/[0.03] rounded-2xl text-sm text-white outline-none"
                        onChange={(event) => setNewAsset({ ...newAsset, [field.key]: event.target.value })}
                      />
                    </div>
                  ))}
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase text-slate-500">Tipo</label>
                    <select
                      className="w-full px-4 py-3 glass bg-white/[0.03] rounded-2xl text-sm text-white"
                      onChange={(event) => setNewAsset({ ...newAsset, equipmentType: event.target.value })}
                    >
                      <option className="bg-[#0f172a]">Biomédico</option>
                      <option className="bg-[#0f172a]">Electrónica</option>
                      <option className="bg-[#0f172a]">Industrial</option>
                    </select>
                  </div>
                </div>
                <div className="flex justify-end gap-3 pt-4">
                  <button type="button" onClick={() => setIsModalOpen(false)} className="px-6 py-3 text-sm text-slate-400">
                    Cancelar
                  </button>
                  <button disabled={saving} className="px-6 py-3 bg-blue-600 text-white rounded-2xl text-sm font-bold">
                    {saving ? 'Guardando...' : 'Guardar equipo'}
                  </button>
                </div>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
