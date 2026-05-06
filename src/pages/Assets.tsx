import React, { useState, useEffect } from 'react';
import { collection, query, getDocs, addDoc, serverTimestamp } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, 
  Search, 
  Filter, 
  MoreVertical, 
  MapPin, 
  Activity, 
  Tag, 
  X,
  ChevronRight,
  Monitor,
  Heart,
  Stethoscope
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Equipment } from '../types';

export default function Assets() {
  const [assets, setAssets] = useState<Equipment[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newAsset, setNewAsset] = useState<Partial<Equipment>>({
    status: 'operational',
    equipmentType: 'Biomédico'
  });

  useEffect(() => {
    fetchAssets();
  }, []);

  async function fetchAssets() {
    try {
      const q = collection(db, 'equipment');
      const querySnapshot = await getDocs(q).catch(e => handleFirestoreError(e, OperationType.LIST, 'equipment'));
      const data = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Equipment));
      setAssets(data);
    } catch (error) {
      console.error("Error fetching assets:", error);
    } finally {
      setLoading(false);
    }
  }

  const handleAddAsset = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addDoc(collection(db, 'equipment'), {
        ...newAsset,
        createdAt: serverTimestamp(),
      }).catch(e => handleFirestoreError(e, OperationType.CREATE, 'equipment'));
      setIsModalOpen(false);
      fetchAssets();
    } catch (error) {
      console.error("Error adding asset:", error);
    }
  };

  const filteredAssets = assets.filter(asset => 
    asset.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    asset.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    asset.brand.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'operational': return 'bg-green-500/10 text-green-400 border-green-500/20';
      case 'maintenance': return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
      case 'out_of_service': return 'bg-red-500/10 text-red-400 border-red-200/20';
      default: return 'bg-slate-500/10 text-slate-400 border-slate-500/20';
    }
  };

  const getIcon = (type: string) => {
    if (type.includes('Monitor')) return <Monitor size={18} />;
    if (type.includes('Desfibrilador')) return <Heart size={18} />;
    return <Stethoscope size={18} />;
  };

  return (
    <div className="space-y-8 animate-in h-full">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-white italic font-serif">Inventario Biomédico</h2>
          <p className="text-sm text-slate-400 font-medium">Control total de ciclo de vida de activos</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center justify-center gap-2 px-6 py-2.5 bg-blue-600 text-white rounded-2xl text-sm font-bold hover:bg-blue-500 transition-all shadow-[0_0_15px_rgba(37,99,235,0.3)]"
        >
          <Plus size={18} /> Registrar Equipo
        </button>
      </div>

      {/* Filters and Search */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
          <input
            type="text"
            placeholder="Buscar por nombre, ID o marca..."
            className="w-full pl-12 pr-4 py-3 glass bg-white/[0.03] border-white/10 rounded-2xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all font-medium placeholder:text-slate-600"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <button className="flex items-center gap-2 px-6 py-3 glass bg-white/[0.03] border-white/10 rounded-2xl text-sm font-bold text-slate-300 hover:text-white transition-all">
          <Filter size={18} /> Filtros Avanzados
        </button>
      </div>

      {/* Assets Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pb-12">
        {loading ? (
          Array(6).fill(0).map((_, i) => (
            <div key={i} className="glass m-0 p-6 animate-pulse h-56 bg-white/[0.02]" />
          ))
        ) : filteredAssets.length > 0 ? (
          filteredAssets.map((asset) => (
            <Link 
              key={asset.id} 
              to={`/assets/${asset.id}`}
              className="group glass p-6 hover:bg-white/[0.07] hover:border-blue-500/30 transition-all flex flex-col h-full relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-24 h-24 bg-blue-600/5 rounded-full -mr-12 -mt-12 transition-all group-hover:scale-150" />
              
              <div className="flex justify-between items-start mb-6 relative z-10">
                <div className={`p-3.5 rounded-2xl flex items-center justify-center transition-all bg-white/5 border border-white/5 text-slate-400 group-hover:bg-blue-600 group-hover:text-white group-hover:shadow-[0_0_15px_rgba(37,99,235,0.4)]`}>
                  {getIcon(asset.equipmentType)}
                </div>
                <div className={`px-2.5 py-1 rounded-lg text-[9px] font-bold uppercase tracking-wider border ${getStatusColor(asset.status)}`}>
                  {asset.status.replace('_', ' ')}
                </div>
              </div>
              
              <div className="flex-1 relative z-10">
                <h3 className="text-lg font-bold text-white truncate mb-1 group-hover:text-blue-400 transition-colors uppercase tracking-tight">{asset.name}</h3>
                <p className="text-[10px] text-slate-400 font-bold flex items-center gap-1.5 mb-6 uppercase tracking-widest">
                  <Tag size={12} className="text-blue-500" /> {asset.brand} • {asset.model}
                </p>
                
                <div className="space-y-2.5 mt-auto">
                   <div className="flex items-center gap-3 text-xs font-semibold text-slate-400">
                      <MapPin size={14} className="text-slate-500" />
                      <span>{asset.location}</span>
                   </div>
                   <div className="flex items-center gap-3 text-xs font-semibold text-slate-400">
                      <Activity size={14} className="text-slate-500" />
                      <span>S/N <span className="text-slate-200 ml-1">{asset.series}</span></span>
                   </div>
                </div>
              </div>

              <div className="mt-8 pt-5 border-t border-white/5 flex items-center justify-between group-hover:border-white/10 relative z-10">
                <div className="text-[9px] text-slate-500 uppercase font-black tracking-tighter">Último Manto: <span className="text-slate-400 ml-1">{asset.lastMaintenanceDate || 'Pinte de Registro'}</span></div>
                <ChevronRight size={16} className="text-slate-600 group-hover:text-blue-400 transform group-hover:translate-x-1 transition-all" />
              </div>
            </Link>
          ))
        ) : (
          <div className="col-span-full py-24 glass border-dashed bg-transparent flex flex-col items-center justify-center text-center">
            <div className="p-6 bg-white/5 rounded-full mb-6 border border-white/5">
              <Search size={40} className="text-slate-600" />
            </div>
            <h3 className="text-xl font-bold text-white">No se detectaron activos</h3>
            <p className="text-slate-500 text-sm mt-2 font-medium">Refina los parámetros de búsqueda o inicia un nuevo registro.</p>
          </div>
        )}
      </div>

      {/* Create Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="fixed inset-0 bg-black/70 backdrop-blur-md z-50 flex items-center justify-center p-4"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed inset-4 md:inset-auto m-auto z-[60] w-full max-w-2xl h-fit glass bg-[#0f172a]/95 p-8 md:p-10 overflow-y-auto"
            >
              <div className="flex justify-between items-start mb-10">
                <div>
                  <h3 className="text-2xl font-bold text-white italic font-serif">Aseguramiento de Activos</h3>
                  <p className="text-sm text-slate-400 mt-1 font-medium italic">Matriz de Hoja de Vida - Nuevo Registro</p>
                </div>
                <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-white/5 border border-transparent hover:border-white/10 rounded-xl transition-all">
                  <X size={24} className="text-slate-500" />
                </button>
              </div>

              <form onSubmit={handleAddAsset} className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {[
                    { label: 'Nombre del Equipo', key: 'name', type: 'text', placeholder: 'Ej. Monitor signos vitales' },
                    { label: 'Marca', key: 'brand', type: 'text', placeholder: 'Ej. Mindray' },
                    { label: 'Modelo', key: 'model', type: 'text', placeholder: 'Ej. uMEC 10' },
                    { label: 'Serie', key: 'series', type: 'text', placeholder: 'Ej. SN123456' },
                    { label: 'Ubicación', key: 'location', type: 'text', placeholder: 'Ej. UCI Adultos' },
                  ].map((field) => (
                    <div key={field.key} className="space-y-2">
                      <label className="text-[10px] font-black uppercase text-slate-500 tracking-[0.2em]">{field.label}</label>
                      <input 
                        required
                        type={field.type} 
                        placeholder={field.placeholder}
                        className="w-full px-5 py-3 glass bg-white/[0.03] border-white/5 rounded-2xl text-sm text-white focus:ring-2 focus:ring-blue-500/20 outline-none placeholder:text-slate-700 transition-all"
                        onChange={(e) => setNewAsset({...newAsset, [field.key]: e.target.value})}
                      />
                    </div>
                  ))}
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase text-slate-500 tracking-[0.2em]">Tipo</label>
                    <select 
                      className="w-full px-5 py-3 glass bg-white/[0.03] border-white/5 rounded-2xl text-sm text-white focus:ring-2 focus:ring-blue-500/20 outline-none transition-all appearance-none"
                      onChange={(e) => setNewAsset({...newAsset, equipmentType: e.target.value})}
                    >
                      <option className="bg-[#0f172a]">Biomédico</option>
                      <option className="bg-[#0f172a]">Electrónica</option>
                      <option className="bg-[#0f172a]">Industrial</option>
                    </select>
                  </div>
                </div>

                <div className="flex justify-end gap-4 pt-8 border-t border-white/5">
                  <button 
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-8 py-3 rounded-2xl text-xs font-black uppercase tracking-widest text-slate-400 hover:text-white hover:bg-white/5 transition-all"
                  >
                    Abortar
                  </button>
                  <button 
                    type="submit"
                    className="px-10 py-3 bg-blue-600 text-white rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-blue-500 transition-all shadow-[0_0_20px_rgba(37,99,235,0.3)]"
                  >
                    Confirmar Registro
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
