import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { BookOpen, Plus, Calendar, X } from 'lucide-react';
import { Training } from '../types';
import { createTraining, listTrainings } from '../lib/dataStore';
import { useAgent } from '../context/AgentContext';

export default function Trainings() {
  const { dataVersion, bumpData, send } = useAgent();
  const [trainings, setTrainings] = useState<Training[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', trainer: '', date: new Date().toISOString().slice(0, 10) });

  useEffect(() => {
    fetchTrainings();
  }, [dataVersion]);

  async function fetchTrainings() {
    try {
      setTrainings(await listTrainings());
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  const handleAddCourse = async (event: React.FormEvent) => {
    event.preventDefault();
    await createTraining({
      title: form.title,
      description: form.description,
      trainer: form.trainer,
      date: new Date(form.date).toISOString(),
      attendees: [],
    });
    setIsModalOpen(false);
    setForm({ title: '', description: '', trainer: '', date: new Date().toISOString().slice(0, 10) });
    bumpData();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Capacitación</h2>
          <p className="text-sm text-slate-400">Registra la formación del personal que usa los equipos.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => send('Registra una capacitación sobre uso seguro de monitores')} className="px-4 py-2 glass text-sm font-bold">
            Pedir al asistente
          </button>
          <button onClick={() => setIsModalOpen(true)} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-2xl text-sm font-bold">
            <Plus size={18} /> Nueva capacitación
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {loading ? (
          Array(4).fill(0).map((_, index) => <div key={index} className="h-40 glass animate-pulse" />)
        ) : trainings.length === 0 ? (
          <div className="col-span-full glass p-12 text-center text-slate-400">Aún no hay capacitaciones registradas.</div>
        ) : (
          trainings.map((course) => (
            <motion.div key={course.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="glass p-6">
              <div className="flex justify-between items-start mb-4">
                <div className="p-3 bg-white/5 rounded-2xl">
                  <BookOpen size={22} />
                </div>
                <div className="flex items-center gap-1 text-xs text-slate-400">
                  <Calendar size={12} /> {course.date.slice(0, 10)}
                </div>
              </div>
              <h3 className="text-lg font-bold mb-2">{course.title}</h3>
              <p className="text-sm text-slate-400 mb-4">{course.description || 'Sin descripción'}</p>
              <p className="text-xs text-slate-300">Instructor: {course.trainer}</p>
            </motion.div>
          ))
        )}
      </div>

      <AnimatePresence>
        {isModalOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed inset-0 bg-black/60 z-50" onClick={() => setIsModalOpen(false)} />
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="fixed left-1/2 top-1/2 z-[60] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 glass bg-[#0f172a] p-8">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold">Nueva capacitación</h3>
                <button onClick={() => setIsModalOpen(false)}><X size={22} /></button>
              </div>
              <form onSubmit={handleAddCourse} className="space-y-4">
                <input required placeholder="Título" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full px-4 py-3 glass rounded-2xl text-sm" />
                <textarea placeholder="Descripción" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full px-4 py-3 glass rounded-2xl text-sm min-h-[100px]" />
                <input required placeholder="Instructor" value={form.trainer} onChange={(e) => setForm({ ...form, trainer: e.target.value })} className="w-full px-4 py-3 glass rounded-2xl text-sm" />
                <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className="w-full px-4 py-3 glass rounded-2xl text-sm" />
                <button className="w-full py-3 bg-blue-600 rounded-2xl font-bold">Guardar</button>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
