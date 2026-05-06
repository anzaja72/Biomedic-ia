import React, { useState, useEffect } from 'react';
import { collection, query, getDocs, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BookOpen, 
  Users, 
  Plus, 
  Calendar, 
  ChevronRight, 
  User,
  ArrowRight,
  X,
  FileText
} from 'lucide-react';
import { Training } from '../types';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

export default function Trainings() {
  const [trainings, setTrainings] = useState<Training[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newTraining, setNewTraining] = useState<Partial<Training>>({
    date: new Date().toISOString(),
    attendees: []
  });

  useEffect(() => {
    fetchTrainings();
  }, []);

  async function fetchTrainings() {
    try {
      const q = collection(db, 'trainings');
      const snap = await getDocs(q);
      setTrainings(snap.docs.map(d => ({ id: d.id, ...d.data() } as Training)));
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  const handleAddCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addDoc(collection(db, 'trainings'), {
        ...newTraining,
        createdAt: serverTimestamp()
      });
      setIsModalOpen(false);
      fetchTrainings();
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Capacitación Técnica</h2>
          <p className="text-sm text-[#8E9299]">Registro de formación al personal médico-asistencial</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center justify-center gap-2 px-4 py-2 bg-[#141414] text-white rounded-lg text-sm font-semibold hover:bg-black transition-all shadow-sm"
        >
          <Plus size={18} /> Registrar Capacitación
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {loading ? (
          Array(4).fill(0).map((_, i) => (
            <div key={i} className="h-40 bg-white rounded-2xl border border-[#E5E5E5] animate-pulse" />
          ))
        ) : (
          trainings.map((course, i) => (
            <motion.div
              key={course.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.1 }}
              className="group bg-white p-6 rounded-3xl border border-[#E5E5E5] hover:border-[#141414] transition-all hover:shadow-xl hover:shadow-black/5"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="p-3 bg-[#F5F5F5] group-hover:bg-[#141414] group-hover:text-white transition-colors rounded-2xl">
                  <BookOpen size={24} />
                </div>
                <div className="flex items-center gap-1 text-[10px] font-bold uppercase text-[#8E9299] tracking-widest bg-gray-50 px-2 py-1 rounded border">
                  <Calendar size={12} /> {format(new Date(course.date), 'dd MMM yyyy')}
                </div>
              </div>
              
              <h3 className="text-lg font-bold mb-2">{course.title}</h3>
              <p className="text-sm text-[#8E9299] mb-6 line-clamp-2">{course.description}</p>
              
              <div className="flex items-center justify-between pt-4 border-t border-[#E5E5E5] group-hover:border-[#141414]/10">
                <div className="flex -space-x-2">
                  {[1, 2, 3].map((_, i) => (
                    <div key={i} className="w-8 h-8 rounded-full border-2 border-white bg-[#F5F5F5] flex items-center justify-center text-[10px] font-bold">
                      <User size={12} />
                    </div>
                  ))}
                  <div className="w-8 h-8 rounded-full border-2 border-white bg-[#141414] flex items-center justify-center text-[10px] font-bold text-white">
                    +{course.attendees?.length || 0}
                  </div>
                </div>
                <div className="flex items-center gap-2 text-xs font-bold text-[#141414]">
                  Instructor: {course.trainer} <ArrowRight size={14} />
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>

      {/* Modal Placeholder */}
      <AnimatePresence>
        {isModalOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            />
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="fixed inset-0 m-auto z-[60] w-full max-w-lg h-fit bg-white rounded-3xl p-8"
            >
               <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold">Nueva Capacitación</h3>
                <button onClick={() => setIsModalOpen(false)}><X size={24} /></button>
              </div>
              <form onSubmit={handleAddCourse} className="space-y-4">
                 <input 
                  required
                  placeholder="Título de la capacitación" 
                  className="w-full px-4 py-3 bg-[#F5F5F5] rounded-xl border-none outline-none focus:ring-2 focus:ring-black/10"
                  onChange={(e) => setNewTraining({...newTraining, title: e.target.value})}
                 />
                 <textarea 
                  placeholder="Descripción" 
                  className="w-full px-4 py-3 bg-[#F5F5F5] rounded-xl border-none outline-none focus:ring-2 focus:ring-black/10 min-h-[100px]"
                  onChange={(e) => setNewTraining({...newTraining, description: e.target.value})}
                 />
                 <input 
                  placeholder="Instructor" 
                  className="w-full px-4 py-3 bg-[#F5F5F5] rounded-xl border-none outline-none focus:ring-2 focus:ring-black/10"
                  onChange={(e) => setNewTraining({...newTraining, trainer: e.target.value})}
                 />
                 <button className="w-full py-4 bg-[#141414] text-white rounded-xl font-bold hover:bg-black transition-all">
                   Guardar Registro
                 </button>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
