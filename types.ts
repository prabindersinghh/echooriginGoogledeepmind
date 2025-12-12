export interface ForensicAnalysis {
  metadata_integrity: string | number;
  artifact_score: string | number;
  generative_artifact_score: string | number;
  notes: string[];
}

export interface EvidenceSources {
  confirming: string[];
  denying: string[];
  neutral: string[];
}

export interface TruthReport {
  verdict: 'TRUE' | 'FALSE' | 'UNVERIFIED';
  confidence: number | string;
  canonical_claim: string;
  summary: string;
  explanation: string[];
  forensic_analysis: ForensicAnalysis;
  evidence_sources: EvidenceSources;
  recommendation: 'accept' | 'human_review' | 'flag_for_risk';
  tweet_summary: string;
  web_sources?: Array<{ uri: string; title: string }>;
}

export interface ProcessingStep {
  id: number;
  label: string;
  status: 'pending' | 'active' | 'completed';
}