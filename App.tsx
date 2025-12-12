import React, { useState } from 'react';
import Header from './components/Header';
import InputForm from './components/InputForm';
import ReportView from './components/ReportView';
import ProcessingPipeline from './components/ProcessingPipeline';
import { analyzeContent, fileToGenerativePart } from './services/geminiService';
import { TruthReport } from './types';

function App() {
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<TruthReport | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async (text: string, file: File | null) => {
    setLoading(true);
    setError(null);
    setReport(null);

    try {
      let fileBase64: string | undefined;
      let mimeType: string | undefined;

      if (file) {
        fileBase64 = await fileToGenerativePart(file);
        mimeType = file.type;
      }

      const result = await analyzeContent(text, fileBase64, mimeType);
      setReport(result);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An unexpected error occurred during analysis.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setReport(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-200 selection:bg-cyan-500/30">
      <Header />
      
      <main className="container mx-auto px-4 py-8 relative">
        {/* Background decorative elements */}
        <div className="fixed top-20 left-10 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="fixed bottom-20 right-10 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none"></div>

        {!report && !loading && (
          <div className="text-center mb-12 mt-12 animate-fade-in">
             <h2 className="text-4xl md:text-5xl font-bold text-white mb-4 tracking-tight">
               Verify the <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-400">Truth</span>.
             </h2>
             <p className="text-slate-400 max-w-2xl mx-auto text-lg">
               Advanced multimodal forensics and reasoning powered by Gemini 3 Pro. 
               Detect manipulation, verify claims, and uncover the source.
             </p>
          </div>
        )}

        {!report && !loading && (
          <InputForm onAnalyze={handleAnalyze} isLoading={loading} />
        )}

        {loading && <ProcessingPipeline />}

        {error && (
          <div className="max-w-3xl mx-auto bg-red-900/20 border border-red-500/50 rounded-xl p-6 mb-8 text-center animate-fade-in">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-12 h-12 text-red-500 mx-auto mb-4">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
            </svg>
            <h3 className="text-xl font-bold text-red-400 mb-2">Analysis Failed</h3>
            <p className="text-slate-300">{error}</p>
            <button 
              onClick={() => setLoading(false)}
              className="mt-4 px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-sm text-white transition-colors border border-slate-700"
            >
              Try Again
            </button>
          </div>
        )}

        {report && (
          <div>
            <div className="flex justify-end mb-4 max-w-5xl mx-auto">
               <button 
                 onClick={handleReset}
                 className="flex items-center text-sm text-slate-400 hover:text-white transition-colors"
               >
                 <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4 mr-1">
                   <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
                 </svg>
                 New Analysis
               </button>
            </div>
            <ReportView report={report} />
          </div>
        )}
      </main>
    </div>
  );
}

export default App;