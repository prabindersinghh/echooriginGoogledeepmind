import React from 'react';
import { TruthReport } from '../types';
import { RadialBarChart, RadialBar, ResponsiveContainer, PolarAngleAxis } from 'recharts';

interface ReportViewProps {
  report: TruthReport;
}

const ReportView: React.FC<ReportViewProps> = ({ report }) => {
  const verdictColor = {
    'TRUE': 'text-green-400 border-green-500/50 bg-green-500/10',
    'FALSE': 'text-red-400 border-red-500/50 bg-red-500/10',
    'UNVERIFIED': 'text-yellow-400 border-yellow-500/50 bg-yellow-500/10',
  }[report.verdict];

  const chartData = [
    {
      name: 'Confidence',
      value: Number(report.confidence) * 100,
      fill: report.verdict === 'TRUE' ? '#4ade80' : report.verdict === 'FALSE' ? '#f87171' : '#facc15',
    },
  ];

  return (
    <div className="w-full max-w-5xl mx-auto animate-fade-in-up">
      {/* Top Summary Card */}
      <div className="bg-slate-800 rounded-2xl p-6 md:p-8 border border-slate-700 shadow-2xl mb-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
          <svg className="w-64 h-64 text-current" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 22C6.477 22 2 17.523 2 12S6.477 2 12 2s10 4.477 10 10-4.477 10-10 10zm0-2a8 8 0 100-16 8 8 0 000 16zm-1-7h2v2h-2v-2zm0-8h2v6h-2V5z"/>
          </svg>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center space-x-4 mb-2">
              <span className={`px-4 py-1.5 rounded-full border font-bold text-sm tracking-widest ${verdictColor}`}>
                {report.verdict}
              </span>
              <span className="text-slate-500 text-sm font-mono">ID: {Math.random().toString(36).substr(2, 9).toUpperCase()}</span>
            </div>
            
            <h2 className="text-2xl font-bold text-white">{report.summary}</h2>
            <p className="text-slate-400 text-sm font-mono border-l-2 border-slate-600 pl-4 py-1">
              CANONICAL CLAIM: "{report.canonical_claim}"
            </p>
            
            <div className="pt-4">
              <h3 className="text-sm font-semibold text-cyan-400 uppercase tracking-wider mb-2">Key Explanation</h3>
              <ul className="space-y-2">
                {report.explanation.map((exp, i) => (
                  <li key={i} className="flex items-start text-slate-300 text-sm">
                    <span className="mr-2 text-cyan-500">•</span>
                    {exp}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="flex flex-col items-center justify-center bg-slate-900/50 rounded-xl p-4 border border-slate-700">
            <h3 className="text-slate-400 text-xs uppercase tracking-widest mb-4">Confidence Score</h3>
            <div className="h-40 w-40 relative">
               <ResponsiveContainer width="100%" height="100%">
                <RadialBarChart 
                  innerRadius="70%" 
                  outerRadius="100%" 
                  barSize={10} 
                  data={chartData} 
                  startAngle={90} 
                  endAngle={-270}
                >
                  <PolarAngleAxis type="number" domain={[0, 100]} angleAxisId={0} tick={false} />
                  <RadialBar background dataKey="value" cornerRadius={30} />
                </RadialBarChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex items-center justify-center flex-col">
                <span className="text-3xl font-bold text-white">{(Number(report.confidence) * 100).toFixed(0)}%</span>
              </div>
            </div>
            <div className="mt-4 w-full">
               <div className="flex justify-between text-xs text-slate-500 mb-1">
                 <span>Recommendation</span>
               </div>
               <div className="bg-slate-800 py-2 px-3 rounded text-center text-sm font-bold text-slate-200 uppercase border border-slate-700">
                 {report.recommendation.replace(/_/g, " ")}
               </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
        {/* Forensics Panel */}
        <div className="bg-slate-800 rounded-2xl p-6 border border-slate-700">
          <h3 className="text-lg font-bold text-white mb-6 flex items-center">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 mr-2 text-purple-400">
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
            </svg>
            Multimodal Forensics
          </h3>
          
          <div className="space-y-6">
            <MetricBar 
              label="Metadata Integrity" 
              value={report.forensic_analysis.metadata_integrity} 
              color="bg-blue-500" 
            />
            <MetricBar 
              label="Artifact Score" 
              value={report.forensic_analysis.artifact_score} 
              color="bg-orange-500" 
            />
            <MetricBar 
              label="Generative AI Indicators" 
              value={report.forensic_analysis.generative_artifact_score} 
              color="bg-purple-500" 
            />
          </div>

          <div className="mt-6 pt-6 border-t border-slate-700">
            <h4 className="text-xs text-slate-400 uppercase tracking-widest mb-3">Forensic Notes</h4>
            <ul className="space-y-2">
              {report.forensic_analysis.notes.map((note, i) => (
                <li key={i} className="text-sm text-slate-300 font-mono text-xs bg-slate-900 p-2 rounded border border-slate-700/50">
                  {note}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Evidence Sources Panel */}
        <div className="bg-slate-800 rounded-2xl p-6 border border-slate-700">
          <h3 className="text-lg font-bold text-white mb-6 flex items-center">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 mr-2 text-cyan-400">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 017.843 4.582M12 3a8.997 8.997 0 00-7.843 4.582m15.686 0A11.953 11.953 0 0112 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0121 12c0 .778-.099 1.533-.284 2.253m-15.686 0A8.959 8.959 0 013 12c0-.778.099-1.533.284-2.253m0 0A11.953 11.953 0 0112 10.5c2.998 0 5.74-1.1 7.843-2.918" />
            </svg>
            Evidence Network
          </h3>

          <div className="space-y-4">
             <SourceGroup title="Confirming Sources" sources={report.evidence_sources.confirming} type="confirm" />
             <SourceGroup title="Denying Sources" sources={report.evidence_sources.denying} type="deny" />
             <SourceGroup title="Neutral Context" sources={report.evidence_sources.neutral} type="neutral" />
          </div>

          {report.web_sources && report.web_sources.length > 0 && (
            <div className="mt-6 pt-6 border-t border-slate-700">
              <h4 className="text-xs text-slate-400 uppercase tracking-widest mb-2">Verified Web Sources (Grounding)</h4>
              <div className="flex flex-col gap-2">
                {report.web_sources.map((source, i) => (
                  <a 
                    key={i} 
                    href={source.uri} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-xs text-cyan-400 hover:underline truncate"
                  >
                    {source.title || source.uri}
                  </a>
                ))}
              </div>
            </div>
          )}

          <div className="mt-8 pt-6 border-t border-slate-700">
            <h4 className="text-xs text-slate-400 uppercase tracking-widest mb-2">Social Summary</h4>
            <div className="bg-slate-900 p-3 rounded-lg border border-slate-700 text-slate-300 text-sm italic">
              "{report.tweet_summary}"
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const MetricBar: React.FC<{ label: string; value: string | number; color: string }> = ({ label, value, color }) => {
  const numValue = typeof value === 'number' ? value : 0;
  const displayValue = typeof value === 'number' ? `${(value * 100).toFixed(0)}%` : value;
  
  return (
    <div>
      <div className="flex justify-between text-sm mb-1">
        <span className="text-slate-300">{label}</span>
        <span className="text-white font-mono">{displayValue}</span>
      </div>
      <div className="w-full bg-slate-900 rounded-full h-2">
        <div 
          className={`${color} h-2 rounded-full transition-all duration-1000`} 
          style={{ width: typeof value === 'number' ? `${value * 100}%` : '0%' }}
        ></div>
      </div>
    </div>
  );
};

const SourceGroup: React.FC<{ title: string; sources: string[]; type: 'confirm' | 'deny' | 'neutral' }> = ({ title, sources, type }) => {
  if (sources.length === 0) return null;

  const colors = {
    confirm: 'text-green-400 border-green-500/20 bg-green-500/5',
    deny: 'text-red-400 border-red-500/20 bg-red-500/5',
    neutral: 'text-slate-400 border-slate-500/20 bg-slate-500/5',
  };

  return (
    <div>
      <h4 className={`text-xs uppercase tracking-widest mb-2 ${type === 'confirm' ? 'text-green-500' : type === 'deny' ? 'text-red-500' : 'text-slate-500'}`}>
        {title}
      </h4>
      <div className="flex flex-wrap gap-2">
        {sources.map((src, i) => (
          <a 
            key={i} 
            href="#" 
            onClick={(e) => e.preventDefault()}
            className={`text-xs px-3 py-1.5 rounded border truncate max-w-full hover:opacity-80 transition-opacity cursor-help ${colors[type]}`}
            title="Source analyzed by EchoOrigin"
          >
            {src}
          </a>
        ))}
      </div>
    </div>
  );
};

export default ReportView;