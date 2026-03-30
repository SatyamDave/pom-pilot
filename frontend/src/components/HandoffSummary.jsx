import { useState } from 'react';
import { ChevronDown, ChevronRight, FileText, Copy, Check, AlertTriangle } from 'lucide-react';

export function HandoffSummary({ briefing, onGenerate, handoff, loading, error }) {
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleGenerate = () => {
    onGenerate();
  };

  const handleCopy = () => {
    if (!handoff) return;

    const textToCopy = `
PRE-APPOINTMENT CLINICAL SUMMARY - ${handoff.patient_name}

${handoff.summary}

Key Clinical Considerations:
${handoff.foods_discussed.map(f => `- ${f}`).join('\n')}

Open Questions for RD:
${handoff.patient_questions.map(q => `- ${q}`).join('\n')}

Adherence Assessment:
${handoff.adherence_notes}

Clinical Flags:
${handoff.flags_for_dietitian.map(f => `⚠️ ${f}`).join('\n')}
    `.trim();

    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-white rounded-3xl border border-stone-200 shadow-sm overflow-hidden flex flex-col">
      {/* Header */}
      <div className="bg-blue-50 px-6 py-4 border-b border-blue-100 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white shadow-sm shadow-blue-100">
            <FileText className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-blue-900 leading-tight">Pre-Appointment Summary</h2>
            <p className="text-[10px] font-bold text-blue-600 uppercase tracking-wider">Clinical Flag Report</p>
          </div>
        </div>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors"
        >
          {isOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
        </button>
      </div>

      {isOpen && (
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {!handoff && !loading && (
            <div className="py-4 text-center space-y-4">
              <p className="text-xs font-medium text-stone-500 leading-relaxed px-4">
                Generate a clinical summary from the extracted patient profile for the dietitian's next session.
              </p>
              <button
                onClick={handleGenerate}
                disabled={!briefing}
                className={`w-full py-3 rounded-xl font-bold text-[11px] uppercase tracking-widest transition-all ${
                  briefing
                    ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-100'
                    : 'bg-stone-100 text-stone-400 cursor-not-allowed'
                }`}
              >
                Generate Clinical Summary
              </button>
            </div>
          )}

          {loading && (
            <div className="flex flex-col items-center justify-center py-8 gap-4">
              <div className="w-10 h-10 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin"></div>
              <p className="text-[10px] font-bold text-stone-400 uppercase tracking-widest animate-pulse">Analyzing patient profile...</p>
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-2xl p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          {handoff && (
            <div className="space-y-6">
              {/* Source label */}
              <div className="flex items-center gap-2 text-[9px] font-bold text-stone-400 uppercase tracking-widest">
                <span className="w-1 h-1 rounded-full bg-blue-400"></span>
                Generated from extracted patient profile
              </div>

              {/* Executive Summary */}
              <section className="bg-stone-50 rounded-2xl p-5 border border-stone-100">
                <h4 className="text-[10px] font-bold uppercase tracking-widest text-stone-400 mb-3">
                  Clinical Overview
                </h4>
                <p className="text-sm text-stone-800 leading-relaxed font-medium">
                  {handoff.summary}
                </p>
              </section>

              {/* Latest Interaction Context */}
              {handoff.latest_interaction && (
                <section className="bg-blue-50/50 rounded-2xl p-5 border border-blue-100">
                  <h4 className="text-[10px] font-bold uppercase tracking-widest text-blue-600 mb-3">
                    Latest Interaction
                  </h4>
                  <div className="space-y-3">
                    <div className="bg-white p-3 rounded-xl border border-stone-100 shadow-sm">
                      <p className="text-[9px] font-bold text-stone-400 uppercase tracking-wider mb-1">Patient</p>
                      <p className="text-xs text-stone-700 italic line-clamp-3">"{handoff.latest_interaction.patient_message}"</p>
                    </div>
                    <div className="bg-pom-50 p-3 rounded-xl border border-pom-100 shadow-sm">
                      <p className="text-[9px] font-bold text-pom-600 uppercase tracking-wider mb-1">Coach</p>
                      <p className="text-xs text-stone-700 line-clamp-3">{handoff.latest_interaction.coach_response}</p>
                    </div>
                  </div>
                </section>
              )}

              {/* Flags Area */}
              {handoff.flags_for_dietitian && handoff.flags_for_dietitian.length > 0 && (
                <section className="bg-amber-50 rounded-2xl p-5 border border-amber-100">
                  <h4 className="text-[10px] font-bold uppercase tracking-widest text-amber-600 mb-3 flex items-center gap-2">
                    <AlertTriangle className="w-3 h-3" />
                    Clinical Flags for RD
                  </h4>
                  <ul className="space-y-2">
                    {handoff.flags_for_dietitian.map((flag, idx) => (
                      <li key={idx} className="text-[13px] text-amber-900 font-bold flex items-start gap-3">
                        <span className="mt-1.5 w-1 h-1 rounded-full bg-amber-400 shrink-0"></span>
                        {flag}
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {/* Patient Insights Grid */}
              {handoff.patient_questions && handoff.patient_questions.length > 0 && (
                <section>
                  <h4 className="text-[10px] font-bold uppercase tracking-widest text-stone-400 mb-2">
                    Questions for RD
                  </h4>
                  <div className="space-y-2">
                    {handoff.patient_questions.map((q, i) => (
                      <div key={i} className="bg-white p-3 rounded-xl border border-stone-100 text-sm text-stone-700 italic leading-snug">
                         "{q}"
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Footer Actions */}
              <div className="pt-4 border-t border-stone-100">
                <button
                  onClick={handleCopy}
                  className="w-full flex items-center justify-center gap-2 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold text-[10px] uppercase tracking-widest transition-all shadow-lg shadow-blue-100"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>Copy to Clipboard</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
