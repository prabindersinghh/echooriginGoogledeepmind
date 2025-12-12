import React, { useEffect, useState } from 'react';
import { ProcessingStep } from '../types';

const steps: ProcessingStep[] = [
  { id: 1, label: "Input Understanding & Entity Extraction", status: 'pending' },
  { id: 2, label: "Multimodal Forensic Analysis", status: 'pending' },
  { id: 3, label: "Fact Verification (Live Search)", status: 'pending' },
  { id: 4, label: "Reasoning & Verdict Synthesis", status: 'pending' },
];

const ProcessingPipeline: React.FC = () => {
  const [currentSteps, setCurrentSteps] = useState(steps);

  useEffect(() => {
    // Simulate pipeline progression for visual feedback
    const timers: ReturnType<typeof setTimeout>[] = [];
    
    // Step 1: Immediately active
    setCurrentSteps(prev => prev.map(s => s.id === 1 ? { ...s, status: 'active' } : s));

    // Step 2
    timers.push(setTimeout(() => {
      setCurrentSteps(prev => prev.map(s => 
        s.id === 1 ? { ...s, status: 'completed' } : 
        s.id === 2 ? { ...s, status: 'active' } : s
      ));
    }, 1500));

    // Step 3
    timers.push(setTimeout(() => {
      setCurrentSteps(prev => prev.map(s => 
        s.id === 2 ? { ...s, status: 'completed' } : 
        s.id === 3 ? { ...s, status: 'active' } : s
      ));
    }, 3500));

    // Step 4
    timers.push(setTimeout(() => {
      setCurrentSteps(prev => prev.map(s => 
        s.id === 3 ? { ...s, status: 'completed' } : 
        s.id === 4 ? { ...s, status: 'active' } : s
      ));
    }, 6000));

    return () => timers.forEach(clearTimeout);
  }, []);

  return (
    <div className="w-full max-w-2xl mx-auto my-12 p-6 bg-slate-800/50 rounded-xl border border-slate-700">
      <h3 className="text-center text-cyan-400 font-mono text-sm uppercase tracking-widest mb-8 animate-pulse">
        Initializing EchoOrigin Neural Pipeline...
      </h3>
      <div className="space-y-6">
        {currentSteps.map((step) => (
          <div key={step.id} className="flex items-center">
             <div className="flex-shrink-0 mr-4">
                {step.status === 'completed' && (
                  <div className="w-6 h-6 rounded-full bg-green-500 flex items-center justify-center">
                    <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                  </div>
                )}
                {step.status === 'active' && (
                  <div className="w-6 h-6 rounded-full border-2 border-cyan-500 border-t-transparent animate-spin"></div>
                )}
                {step.status === 'pending' && (
                  <div className="w-6 h-6 rounded-full border-2 border-slate-600"></div>
                )}
             </div>
             <div className={`flex-1 text-sm font-medium ${
               step.status === 'active' ? 'text-cyan-400' : 
               step.status === 'completed' ? 'text-slate-300' : 'text-slate-600'
             }`}>
               {step.label}
             </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ProcessingPipeline;