import { useState } from 'react';
import { ChevronDown, ChevronRight, FileText, Copy, Check } from 'lucide-react';

export function HandoffSummary({ briefing, onGenerateHandoff, handoff, loading, error }) {
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleGenerate = () => {
    onGenerateHandoff();
  };

  const handleCopy = () => {
    if (!handoff) return;

    const textToCopy = `
DIETITIAN HANDOFF - ${handoff.patient_name}

${handoff.summary}

Foods Discussed:
${handoff.foods_discussed.map(f => `- ${f}`).join('\n')}

Patient Questions:
${handoff.patient_questions.map(q => `- ${q}`).join('\n')}

Adherence Notes:
${handoff.adherence_notes}

Flags for Dietitian:
${handoff.flags_for_dietitian.map(f => `⚠️ ${f}`).join('\n')}
    `.trim();

    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-white rounded-lg border border-stone-200">
      {/* Header - Collapsible */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-6 hover:bg-stone-50 transition-colors"
      >
        <div className="flex items-center gap-2">
          <FileText className="w-5 h-5 text-stone-400" />
          <h2 className="text-lg font-bold text-stone-900">Dietitian Handoff</h2>
        </div>
        {isOpen ? (
          <ChevronDown className="w-5 h-5 text-stone-400" />
        ) : (
          <ChevronRight className="w-5 h-5 text-stone-400" />
        )}
      </button>

      {/* Content */}
      {isOpen && (
        <div className="px-6 pb-6 border-t border-stone-200 pt-4">
          {!handoff && !loading && (
            <div>
              <p className="text-sm text-stone-600 mb-4">
                Generate a summary for the dietitian before their next appointment with this patient.
              </p>
              <button
                onClick={handleGenerate}
                disabled={!briefing}
                className={`px-6 py-2 rounded-lg font-medium transition-colors ${
                  briefing
                    ? 'bg-sage-600 hover:bg-sage-700 text-white'
                    : 'bg-stone-200 text-stone-400 cursor-not-allowed'
                }`}
              >
                Generate Handoff Summary
              </button>
            </div>
          )}

          {loading && (
            <div className="flex items-center gap-3 text-stone-600">
              <div className="animate-spin rounded-full h-5 w-5 border-2 border-sage-600 border-t-transparent"></div>
              <span className="text-sm">Generating handoff summary...</span>
            </div>
          )}

          {error && (
            <div className="p-3 bg-pom-50 border border-pom-200 rounded-lg">
              <p className="text-sm text-pom-700">{error}</p>
            </div>
          )}

          {handoff && (
            <div className="space-y-4">
              {/* Summary */}
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-stone-400 mb-2">
                  Summary
                </h4>
                <p className="text-sm text-stone-700">{handoff.summary}</p>
              </div>

              {/* Foods Discussed */}
              {handoff.foods_discussed && handoff.foods_discussed.length > 0 && (
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-stone-400 mb-2">
                    Foods Discussed
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {handoff.foods_discussed.map((food, idx) => (
                      <span
                        key={idx}
                        className="bg-sage-50 text-sage-700 px-2 py-1 rounded-md text-sm font-mono"
                      >
                        {food}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Patient Questions */}
              {handoff.patient_questions && handoff.patient_questions.length > 0 && (
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-stone-400 mb-2">
                    Questions Needing RD Input
                  </h4>
                  <ul className="space-y-1">
                    {handoff.patient_questions.map((question, idx) => (
                      <li key={idx} className="text-sm text-stone-700 flex items-start gap-2">
                        <span className="text-stone-400">•</span>
                        <span>{question}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Adherence Notes */}
              {handoff.adherence_notes && (
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-stone-400 mb-2">
                    Adherence Notes
                  </h4>
                  <p className="text-sm text-stone-700">{handoff.adherence_notes}</p>
                </div>
              )}

              {/* Flags */}
              {handoff.flags_for_dietitian && handoff.flags_for_dietitian.length > 0 && (
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-amber-700 mb-2">
                    Flags for Dietitian
                  </h4>
                  <ul className="space-y-1">
                    {handoff.flags_for_dietitian.map((flag, idx) => (
                      <li key={idx} className="text-sm text-amber-900 flex items-start gap-2">
                        <span>⚠️</span>
                        <span>{flag}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Copy Button */}
              <div className="pt-2">
                <button
                  onClick={handleCopy}
                  className="flex items-center gap-2 px-4 py-2 bg-sage-600 hover:bg-sage-700 text-white rounded-lg font-medium text-sm transition-colors"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>Copy Summary</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
