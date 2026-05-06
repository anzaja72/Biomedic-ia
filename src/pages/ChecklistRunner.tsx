import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc, collection, addDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ArrowLeft, 
  CheckCircle2, 
  X, 
  ChevronRight, 
  ChevronLeft,
  Save,
  AlertCircle,
  FileText,
  Clock,
  PenTool
} from 'lucide-react';
import SignatureCanvas from 'react-signature-canvas';
import { ChecklistResult, Equipment, MaintenanceSchedule } from '../types';

export default function ChecklistRunner() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [task, setTask] = useState<MaintenanceSchedule | null>(null);
  const [equipment, setEquipment] = useState<Equipment | null>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [results, setResults] = useState<ChecklistResult[]>([]);
  const [notes, setNotes] = useState('');
  const [isSignatureModalOpen, setIsSignatureModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const signatureRef = useRef<any>(null);

  const checklistSteps = [
    "Inspección externa de la carcasa",
    "Verificación de integridad de cables y conectores",
    "Prueba de encendido y autodiagnóstico",
    "Verificación de alarmas visuales y sonoras",
    "Medición de parámetros con simulador",
    "Limpieza interna y externa",
    "Etiquetado de mantenimiento realizado"
  ];

  useEffect(() => {
    async function fetchData() {
      if (!id) return;
      try {
        const taskRef = doc(db, 'maintenance_schedules', id);
        const taskSnap = await getDoc(taskRef);
        if (taskSnap.exists()) {
          const taskData = taskSnap.data() as MaintenanceSchedule;
          setTask({ id: taskSnap.id, ...taskData });
          
          const equipRef = doc(db, 'equipment', taskData.equipmentId);
          const equipSnap = await getDoc(equipRef);
          if (equipSnap.exists()) {
            setEquipment({ id: equipSnap.id, ...equipSnap.data() } as Equipment);
          }
        }
        
        // Initialize results
        setResults(checklistSteps.map(step => ({ step, status: 'pass' })));
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [id]);

  const handleStatusChange = (status: 'pass' | 'fail' | 'na') => {
    const newResults = [...results];
    newResults[currentStep].status = status;
    setResults(newResults);
  };

  const handleNext = () => {
    if (currentStep < checklistSteps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      setIsSignatureModalOpen(true);
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = async () => {
    if (!task || !equipment || !auth.currentUser) return;
    
    try {
      const signatureData = signatureRef.current?.getTrimmedCanvas().toDataURL('image/png');
      
      // Create maintenance record
      await addDoc(collection(db, 'equipment', equipment.id, 'maintenance_records'), {
        equipmentId: equipment.id,
        scheduleId: task.id,
        techId: auth.currentUser.uid,
        techName: auth.currentUser.displayName || 'Técnico',
        date: new Date().toISOString(),
        checklistResults: results,
        notes,
        signatureUrl: signatureData, // Cloud storage would be better, but works for demo
        createdAt: serverTimestamp()
      });

      // Update schedule task
      await updateDoc(doc(db, 'maintenance_schedules', task.id), {
        status: 'completed'
      });

      // Update equipment last maintenance
      await updateDoc(doc(db, 'equipment', equipment.id), {
        lastMaintenanceDate: new Date().toISOString(),
        status: 'operational'
      });

      navigate('/maintenance');
    } catch (error) {
      console.error("Error submitting maintenance:", error);
    }
  };

  if (loading) return <div>Cargando...</div>;
  if (!task || !equipment) return <div>Error: Tarea no encontrada</div>;

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-20">
      {/* Header */}
      <div className="flex items-center justify-between">
        <button onClick={() => navigate(-1)} className="p-2 hover:bg-white rounded-full transition-colors text-[#8E9299]">
          <ArrowLeft size={24} />
        </button>
        <div className="text-center">
          <h2 className="text-xl font-bold">Ejecución de Mantenimiento</h2>
          <p className="text-xs text-[#8E9299] uppercase tracking-widest">{equipment.name} • {equipment.series}</p>
        </div>
        <div className="w-10" /> {/* Spacer */}
      </div>

      {/* Progress Bar */}
      <div className="bg-white p-6 rounded-3xl border border-[#E5E5E5] shadow-sm">
        <div className="flex justify-between items-center mb-4">
          <span className="text-xs font-bold uppercase text-[#8E9299]">Paso {currentStep + 1} de {checklistSteps.length}</span>
          <span className="text-xs font-bold text-[#141414]">{Math.round(((currentStep + 1) / checklistSteps.length) * 100)}%</span>
        </div>
        <div className="w-full h-1.5 bg-[#F5F5F5] rounded-full overflow-hidden">
          <motion.div 
            className="h-full bg-[#141414]" 
            initial={{ width: 0 }}
            animate={{ width: `${((currentStep + 1) / checklistSteps.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Checklist Card */}
      <motion.div 
        key={currentStep}
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-3xl border border-[#E5E5E5] overflow-hidden shadow-xl shadow-black/5"
      >
        <div className="p-8 space-y-8">
          <div className="space-y-4">
            <h3 className="text-2xl font-bold leading-tight">
              {checklistSteps[currentStep]}
            </h3>
            <p className="text-sm text-[#8E9299]">
              Realice la verificación física según el protocolo de mantenimiento preventivo para {equipment.equipmentType}.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {[
              { id: 'pass', label: 'CUMPLE', icon: CheckCircle2, color: 'text-green-600', bg: 'bg-green-50', border: 'border-green-200' },
              { id: 'fail', label: 'FALLA', icon: AlertCircle, color: 'text-red-600', bg: 'bg-red-50', border: 'border-red-200' },
              { id: 'na', label: 'N/A', icon: X, color: 'text-gray-600', bg: 'bg-gray-50', border: 'border-gray-200' },
            ].map((option) => (
              <button
                key={option.id}
                onClick={() => handleStatusChange(option.id as any)}
                className={`flex flex-col items-center justify-center p-6 rounded-2xl border-2 transition-all gap-3 ${
                  results[currentStep].status === option.id 
                    ? `${option.bg} ${option.border}` 
                    : 'bg-white border-[#E5E5E5] hover:bg-gray-50'
                }`}
              >
                <option.icon size={32} className={results[currentStep].status === option.id ? option.color : 'text-[#8E9299]'} />
                <span className={`text-xs font-bold tracking-widest ${results[currentStep].status === option.id ? option.color : 'text-[#8E9299]'}`}>
                  {option.label}
                </span>
              </button>
            ))}
          </div>

          <div className="space-y-2">
             <label className="text-xs font-bold uppercase text-[#8E9299]">Comentarios / Observaciones</label>
             <textarea 
               value={results[currentStep].comment || ''}
               onChange={(e) => {
                 const newResults = [...results];
                 newResults[currentStep].comment = e.target.value;
                 setResults(newResults);
               }}
               placeholder="Ingrese cualquier irregularidad encontrada..."
               className="w-full p-4 rounded-2xl border border-[#E5E5E5] bg-gray-50 text-sm focus:outline-none focus:ring-2 focus:ring-[#141414]/10 min-h-[100px]"
             />
          </div>
        </div>

        <div className="p-4 bg-gray-50 border-t border-[#E5E5E5] flex justify-between gap-4">
          <button 
            onClick={handlePrev}
            disabled={currentStep === 0}
            className="flex-1 flex items-center justify-center gap-2 py-4 px-6 rounded-2xl font-bold bg-white border border-[#E5E5E5] text-[#8E9299] disabled:opacity-30 disabled:cursor-not-allowed hover:bg-white transition-all shadow-sm"
          >
            <ChevronLeft size={20} /> Anterior
          </button>
          <button 
            onClick={handleNext}
            className="flex-1 flex items-center justify-center gap-2 py-4 px-6 rounded-2xl font-bold bg-[#141414] text-white hover:bg-black transition-all shadow-lg shadow-black/10"
          >
            {currentStep === checklistSteps.length - 1 ? 'Finalizar' : 'Siguiente'} <ChevronRight size={20} />
          </button>
        </div>
      </motion.div>

      {/* Signature Modal */}
      <AnimatePresence>
        {isSignatureModalOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-md z-[100] flex items-center justify-center p-4"
            />
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="fixed inset-0 m-auto z-[110] w-full max-w-xl h-fit bg-white rounded-3xl p-8 space-y-6"
            >
              <div className="text-center space-y-2">
                <div className="inline-flex p-3 bg-gray-100 rounded-full mb-2">
                  <PenTool size={24} className="text-[#141414]" />
                </div>
                <h3 className="text-2xl font-bold">Resumen y Firma</h3>
                <p className="text-sm text-[#8E9299]">Verifique los datos antes de cerrar la orden de servicio.</p>
              </div>

              <div className="bg-gray-50 p-4 rounded-2xl border border-[#E5E5E5] space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-[#8E9299]">Tareas Completadas</span>
                  <span className="font-bold">{results.filter(r => r.status === 'pass').length} / {results.length}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-[#8E9299]">Anomalías Reportadas</span>
                  <span className="font-bold text-red-600">{results.filter(r => r.status === 'fail').length}</span>
                </div>
              </div>

              <div className="space-y-4">
                <label className="text-xs font-bold uppercase tracking-widest text-[#8E9299]">Firma del Responsable</label>
                <div className="border border-[#E5E5E5] bg-gray-50 rounded-2xl overflow-hidden touch-none h-48">
                  <SignatureCanvas 
                    ref={signatureRef}
                    penColor="#141414"
                    canvasProps={{ className: 'w-full h-full' }}
                  />
                </div>
                <button 
                  onClick={() => signatureRef.current?.clear()} 
                  className="text-xs font-bold text-[#8E9299] hover:text-black uppercase tracking-widest"
                >
                  Limpiar Firma
                </button>
              </div>

              <div className="flex gap-4">
                <button 
                  onClick={() => setIsSignatureModalOpen(false)}
                  className="flex-1 py-4 font-bold text-[#8E9299] bg-white border border-[#E5E5E5] rounded-2xl hover:bg-gray-50"
                >
                  Regresar
                </button>
                <button 
                  onClick={handleSubmit}
                  className="flex-1 flex items-center justify-center gap-2 py-4 bg-[#141414] text-white font-bold rounded-2xl hover:bg-black shadow-lg shadow-black/10"
                >
                  <Save size={20} /> Guardar Registro
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
