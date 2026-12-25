import React, { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, CheckCircle2, X, ChevronRight, ChevronLeft, Save, AlertCircle, PenTool } from 'lucide-react';
import SignatureCanvas from 'react-signature-canvas';
import { ChecklistResult, Equipment, MaintenanceSchedule } from '../types';
import { createRecord, getEquipment, getSchedule, updateEquipment, updateSchedule } from '../lib/dataStore';
import { isDemoSession, DEMO_USER } from '../lib/session';
import { auth } from '../lib/firebase';
import { useAgent } from '../context/AgentContext';

const CHECKLIST_STEPS = [
  'Inspección externa de la carcasa',
  'Verificación de cables y conectores',
  'Prueba de encendido y autodiagnóstico',
  'Verificación de alarmas visuales y sonoras',
  'Medición de parámetros con simulador',
  'Limpieza interna y externa',
  'Etiquetado de mantenimiento realizado',
];

export default function ChecklistRunner() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { bumpData } = useAgent();
  const [task, setTask] = useState<MaintenanceSchedule | null>(null);
  const [equipment, setEquipment] = useState<Equipment | null>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [results, setResults] = useState<ChecklistResult[]>([]);
  const [notes, setNotes] = useState('');
  const [isSignatureModalOpen, setIsSignatureModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const signatureRef = useRef<any>(null);

  useEffect(() => {
    async function fetchData() {
      if (!id) return;
      try {
        const foundTask = await getSchedule(id);
        if (foundTask) {
          setTask(foundTask);
          setEquipment(await getEquipment(foundTask.equipmentId));
        }
        setResults(CHECKLIST_STEPS.map((step) => ({ step, status: 'pass' })));
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [id]);

  const handleSubmit = async () => {
    if (!task || !equipment) return;
    setSaving(true);
    try {
      const signatureData = signatureRef.current?.getTrimmedCanvas().toDataURL('image/png');
      const techId = isDemoSession() ? DEMO_USER.uid : auth.currentUser?.uid || 'unknown';
      const techName = isDemoSession()
        ? DEMO_USER.displayName
        : auth.currentUser?.displayName || 'Técnico';

      await createRecord({
        equipmentId: equipment.id,
        scheduleId: task.id,
        techId,
        techName,
        date: new Date().toISOString(),
        checklistResults: results,
        notes,
        signatureUrl: signatureData,
      });
      await updateSchedule(task.id, { status: 'completed' });
      await updateEquipment(equipment.id, {
        lastMaintenanceDate: new Date().toISOString(),
        status: results.some((item) => item.status === 'fail') ? 'maintenance' : 'operational',
      });
      bumpData();
      navigate('/maintenance');
    } catch (error) {
      console.error('Error submitting maintenance:', error);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="text-slate-400">Cargando orden...</div>;
  if (!task || !equipment) return <div className="glass p-8 text-center">No se encontró la orden.</div>;

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-20">
      <div className="flex items-center justify-between">
        <button onClick={() => navigate(-1)} className="p-2 hover:bg-white/5 rounded-full text-slate-400">
          <ArrowLeft size={24} />
        </button>
        <div className="text-center">
          <h2 className="text-xl font-bold">Ejecutar mantenimiento</h2>
          <p className="text-xs text-slate-400">{equipment.name} · {equipment.series}</p>
        </div>
        <div className="w-10" />
      </div>

      <div className="glass p-6">
        <div className="flex justify-between items-center mb-4">
          <span className="text-xs font-bold uppercase text-slate-400">Paso {currentStep + 1} de {CHECKLIST_STEPS.length}</span>
          <span className="text-xs font-bold">{Math.round(((currentStep + 1) / CHECKLIST_STEPS.length) * 100)}%</span>
        </div>
        <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-blue-500"
            animate={{ width: `${((currentStep + 1) / CHECKLIST_STEPS.length) * 100}%` }}
          />
        </div>
      </div>

      <motion.div key={currentStep} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="glass overflow-hidden">
        <div className="p-8 space-y-8">
          <div>
            <h3 className="text-2xl font-bold leading-tight">{CHECKLIST_STEPS[currentStep]}</h3>
            <p className="text-sm text-slate-400 mt-2">Marca el resultado de esta verificación.</p>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {[
              { id: 'pass', label: 'Cumple', icon: CheckCircle2 },
              { id: 'fail', label: 'Falla', icon: AlertCircle },
              { id: 'na', label: 'No aplica', icon: X },
            ].map((option) => (
              <button
                key={option.id}
                onClick={() => {
                  const next = [...results];
                  next[currentStep].status = option.id as ChecklistResult['status'];
                  setResults(next);
                }}
                className={`flex flex-col items-center justify-center p-5 rounded-2xl border gap-2 ${
                  results[currentStep]?.status === option.id
                    ? 'bg-blue-600/20 border-blue-500/40'
                    : 'bg-white/5 border-white/10'
                }`}
              >
                <option.icon size={24} />
                <span className="text-xs font-bold">{option.label}</span>
              </button>
            ))}
          </div>
          <textarea
            value={results[currentStep]?.comment || ''}
            onChange={(event) => {
              const next = [...results];
              next[currentStep].comment = event.target.value;
              setResults(next);
            }}
            placeholder="Observaciones de este paso"
            className="w-full p-4 rounded-2xl bg-white/5 border border-white/10 text-sm min-h-[100px] outline-none"
          />
        </div>
        <div className="p-4 border-t border-white/10 flex gap-3">
          <button
            onClick={() => setCurrentStep((value) => Math.max(0, value - 1))}
            disabled={currentStep === 0}
            className="flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl bg-white/5 disabled:opacity-30"
          >
            <ChevronLeft size={18} /> Anterior
          </button>
          <button
            onClick={() => {
              if (currentStep < CHECKLIST_STEPS.length - 1) setCurrentStep(currentStep + 1);
              else setIsSignatureModalOpen(true);
            }}
            className="flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl bg-blue-600 font-bold"
          >
            {currentStep === CHECKLIST_STEPS.length - 1 ? 'Finalizar' : 'Siguiente'} <ChevronRight size={18} />
          </button>
        </div>
      </motion.div>

      <AnimatePresence>
        {isSignatureModalOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed inset-0 bg-black/60 z-[100]" />
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="fixed left-1/2 top-1/2 z-[110] w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 -translate-y-1/2 glass bg-[#0f172a] p-8 space-y-5">
              <div className="text-center">
                <PenTool className="mx-auto mb-2 text-blue-400" />
                <h3 className="text-2xl font-bold">Cerrar orden</h3>
              </div>
              <textarea
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                placeholder="Resumen del trabajo realizado"
                className="w-full p-4 rounded-2xl bg-white/5 border border-white/10 text-sm min-h-[80px]"
              />
              <div className="border border-white/10 bg-white rounded-2xl overflow-hidden h-40">
                <SignatureCanvas ref={signatureRef} penColor="#141414" canvasProps={{ className: 'w-full h-full' }} />
              </div>
              <div className="flex gap-3">
                <button onClick={() => setIsSignatureModalOpen(false)} className="flex-1 py-3 rounded-2xl bg-white/5">
                  Volver
                </button>
                <button onClick={handleSubmit} disabled={saving} className="flex-1 py-3 rounded-2xl bg-blue-600 font-bold flex items-center justify-center gap-2">
                  <Save size={18} /> {saving ? 'Guardando...' : 'Guardar'}
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
