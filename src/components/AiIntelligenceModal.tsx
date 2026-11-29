// src/components/AiIntelligenceModal.tsx
import React, { useState } from 'react';
import { 
  Sparkles, 
  RefreshCw, 
  ShieldCheck, 
  CheckCircle2, 
  FileText, 
  Copy, 
  Check
} from 'lucide-react';
import { Property } from '../types';

interface AiIntelligenceModalProps {
  isOpen: boolean;
  onClose: () => void;
  property: Property | null;
}

export const AiIntelligenceModal: React.FC<AiIntelligenceModalProps> = ({
  isOpen,
  onClose,
  property
}) => {
  const [promptType, setPromptType] = useState<'DEEP_VALUATION' | 'PPRA_COMPLIANCE' | 'ZAP_COPY_OPTIMIZATION'>('DEEP_VALUATION');
  const [analysisResult, setAnalysisResult] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!isOpen || !property) return null;

  const handleGenerate = async (type = promptType) => {
    try {
      setLoading(true);
      setAnalysisResult(null);
      const res = await fetch('/api/ai/intelligence', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          propertyId: property.id,
          promptType: type
        })
      });

      if (res.ok) {
        const data = await res.json();
        setAnalysisResult(data.analysis);
      } else {
        const err = await res.json();
        setAnalysisResult(`AI Analysis error: ${err.error || 'Server error'}`);
      }
    } catch (e: any) {
      setAnalysisResult(`Failed to connect to AI engine: ${e.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (!analysisResult) return;
    navigator.clipboard.writeText(analysisResult);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 bg-neutral-950/85 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-neutral-900 border border-neutral-800 rounded-2xl max-w-2xl w-full max-h-[90vh] flex flex-col p-6 space-y-4 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
          <div className="flex items-center space-x-2 text-amber-400">
            <Sparkles className="w-5 h-5" />
            <div>
              <h3 className="text-base font-bold text-white">AI Real Estate Intelligence</h3>
              <span className="text-[11px] text-neutral-400">
                gemini-3.1-pro-preview • Thinking: HIGH • {property.masterReference}
              </span>
            </div>
          </div>
          <button onClick={onClose} className="text-neutral-400 hover:text-white text-sm">✕</button>
        </div>

        {/* Property Brief */}
        <div className="bg-neutral-800/50 p-3 rounded-lg flex items-center justify-between text-xs">
          <div>
            <h4 className="font-bold text-white">{property.title}</h4>
            <span className="text-neutral-400">{property.suburb}, {property.city} • {property.formattedPrice}</span>
          </div>
          <span className="font-mono text-amber-400 font-bold">{property.sourceId}</span>
        </div>

        {/* Audit Mode Selector */}
        <div className="grid grid-cols-3 gap-2 text-xs">
          <button
            onClick={() => {
              setPromptType('DEEP_VALUATION');
              handleGenerate('DEEP_VALUATION');
            }}
            className={`p-2.5 rounded-lg border font-semibold text-center transition-all ${
              promptType === 'DEEP_VALUATION'
                ? 'border-amber-400 bg-amber-400/10 text-white'
                : 'border-neutral-800 bg-neutral-800/40 text-neutral-400'
            }`}
          >
            Deeds Valuation CMA
          </button>

          <button
            onClick={() => {
              setPromptType('PPRA_COMPLIANCE');
              handleGenerate('PPRA_COMPLIANCE');
            }}
            className={`p-2.5 rounded-lg border font-semibold text-center transition-all ${
              promptType === 'PPRA_COMPLIANCE'
                ? 'border-amber-400 bg-amber-400/10 text-white'
                : 'border-neutral-800 bg-neutral-800/40 text-neutral-400'
            }`}
          >
            PPRA / POPIA Audit
          </button>

          <button
            onClick={() => {
              setPromptType('ZAP_COPY_OPTIMIZATION');
              handleGenerate('ZAP_COPY_OPTIMIZATION');
            }}
            className={`p-2.5 rounded-lg border font-semibold text-center transition-all ${
              promptType === 'ZAP_COPY_OPTIMIZATION'
                ? 'border-amber-400 bg-amber-400/10 text-white'
                : 'border-neutral-800 bg-neutral-800/40 text-neutral-400'
            }`}
          >
            ZAP Copy Optimization
          </button>
        </div>

        {/* Output Box */}
        <div className="flex-1 overflow-y-auto bg-neutral-950 p-4 rounded-xl border border-neutral-800 min-h-[220px]">
          {loading ? (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-3 py-12">
              <RefreshCw className="w-8 h-8 text-amber-500 animate-spin" />
              <div className="text-xs text-neutral-300 font-semibold">
                Reasoning with Gemini 3.1 Pro (High Thinking Mode)...
              </div>
              <p className="text-[11px] text-neutral-500 max-w-xs">
                Auditing South African deeds registry thresholds, municipal valuation rates, and STSMA compliance...
              </p>
            </div>
          ) : analysisResult ? (
            <div className="space-y-3">
              <div className="flex justify-between items-center pb-2 border-b border-neutral-800">
                <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider flex items-center space-x-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Verified High-Thinking Intelligence</span>
                </span>
                <button
                  onClick={handleCopy}
                  className="flex items-center space-x-1 text-xs text-neutral-400 hover:text-white"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
              <div className="text-xs text-neutral-200 whitespace-pre-wrap font-sans leading-relaxed">
                {analysisResult}
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 text-neutral-500 text-xs">
              <Sparkles className="w-8 h-8 text-neutral-700 mb-2" />
              <span>Select an audit mode above to generate deep intelligence with Gemini 3.1 Pro.</span>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="pt-2 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-neutral-800 hover:bg-neutral-700 text-white rounded text-xs font-semibold"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
