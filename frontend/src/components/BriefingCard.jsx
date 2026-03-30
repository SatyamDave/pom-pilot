import { useState, useEffect } from 'react';
import { RefreshCw, User, Eye, EyeOff } from 'lucide-react';

export function BriefingCard({ briefing, loading, error, onRefresh, patientId }) {
  const [showSource, setShowSource] = useState(false);
  const [sourceNotes, setSourceNotes] = useState(null);
  const [sourceLoading, setSourceLoading] = useState(false);

  // Fetch source notes when toggled on
  useEffect(() => {
    if (showSource && !sourceNotes && patientId) {
      setSourceLoading(true);
      fetch(`/api/patients/${patientId}/raw-notes`)
        .then(res => res.json())
        .then(data => setSourceNotes(data.notes || []))
        .catch(() => setSourceNotes([]))
        .finally(() => setSourceLoading(false));
    }
  }, [showSource, sourceNotes, patientId]);

  // Reset source notes when patient changes
  useEffect(() => {
    setSourceNotes(null);
    setShowSource(false);
  }, [patientId]);

  if (loading) {
    return (
      <div className="bg-white rounded-3xl border border-stone-200 shadow-sm p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-stone-200 rounded w-1/3"></div>
          <div className="space-y-2">
            <div className="h-4 bg-stone-200 rounded"></div>
            <div className="h-4 bg-stone-200 rounded w-5/6"></div>
          </div>
        </div>
        <p className="text-sm text-stone-500 mt-4">Extracting patient profile from Healthie charting notes...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-3xl border border-pom-200 shadow-sm p-6">
        <div className="text-pom-700">
          <p className="font-medium">Error loading briefing</p>
          <p className="text-sm mt-1">{error}</p>
        </div>
        <button
          onClick={onRefresh}
          className="mt-4 px-4 py-2 bg-sage-600 hover:bg-sage-700 text-white rounded-lg font-medium text-sm"
        >
          Retry
        </button>
      </div>
    );
  }

  if (!briefing) {
    return null;
  }

  return (
    <div className="bg-white rounded-3xl border border-stone-200 shadow-sm overflow-hidden flex flex-col h-full">
      {/* Header with Clinical Branding */}
      <div className="bg-sage-50 px-6 py-4 border-b border-sage-100 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-sage-600 rounded-lg flex items-center justify-center text-white">
            <User className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-sage-900 leading-tight">{briefing.patient_name}</h2>
            <p className="text-[10px] font-bold text-sage-600 uppercase tracking-wider">Clinical Ground Truth</p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setShowSource(!showSource)}
            className={`p-2 rounded-lg transition-colors ${
              showSource ? 'bg-blue-100 text-blue-700' : 'text-sage-600 hover:bg-sage-100'
            }`}
            title={showSource ? 'Hide source notes' : 'View source notes'}
          >
            {showSource ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
          <button
            onClick={onRefresh}
            className="p-2 text-sage-600 hover:bg-sage-100 rounded-lg transition-colors"
            title="Refresh from Healthie"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-8">
        {/* Source Notes Panel */}
        {showSource && (
          <section className="bg-blue-50 rounded-2xl p-5 border border-blue-200">
            <h3 className="text-[10px] font-bold uppercase tracking-widest text-blue-600 mb-3 flex items-center gap-2">
              <Eye className="w-3 h-3" />
              Source Charting Notes (from Healthie)
            </h3>
            {sourceLoading ? (
              <div className="flex items-center gap-2 py-4">
                <div className="w-4 h-4 border-2 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
                <span className="text-xs text-blue-600">Loading source notes...</span>
              </div>
            ) : sourceNotes && sourceNotes.length > 0 ? (
              <div className="space-y-3 max-h-64 overflow-y-auto">
                {sourceNotes.map((note, idx) => (
                  <div key={idx} className="bg-white rounded-xl p-3 border border-blue-100 text-xs">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-blue-800">{note.form_name || 'Clinical Note'}</span>
                      <span className="text-blue-500 text-[10px]">
                        {new Date(note.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    {note.dietitian_note && (
                      <p className="text-stone-600 leading-relaxed whitespace-pre-wrap line-clamp-4">
                        {note.dietitian_note.slice(0, 500)}{note.dietitian_note.length > 500 ? '...' : ''}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-blue-500 italic">No source notes available</p>
            )}
            <p className="text-[9px] text-blue-400 mt-2 italic">
              The profile below was extracted from these notes using structured LLM analysis.
            </p>
          </section>
        )}

        {/* Key Health Context */}
        {briefing.key_health_context && (
          <section>
            <h3 className="text-[11px] font-bold uppercase tracking-widest text-stone-400 mb-3 flex items-center gap-2">
              <span className="w-1 h-1 rounded-full bg-stone-300"></span>
              Clinical Context
            </h3>
            <div className="bg-stone-50 rounded-2xl p-4 border border-stone-100">
              <p className="text-sm text-stone-700 leading-relaxed italic">"{briefing.key_health_context}"</p>
            </div>
          </section>
        )}

        {/* Hard Rules - Safety First */}
        <section>
          <h3 className="text-[11px] font-bold uppercase tracking-widest text-pom-500 mb-3 flex items-center gap-2">
            <span className="w-1 h-1 rounded-full bg-pom-500"></span>
            Safety Restrictions (Hard Rules)
          </h3>
          {briefing.hard_rules && briefing.hard_rules.length > 0 ? (
            <div className="grid grid-cols-1 gap-2">
              {briefing.hard_rules.map((rule, idx) => (
                <div
                  key={idx}
                  className="bg-pom-50 text-pom-700 px-4 py-2.5 rounded-xl text-sm font-semibold border border-pom-100 flex items-center gap-3"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-pom-400 shrink-0"></span>
                  {rule}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-stone-400 italic px-1">No contraindications noted.</p>
          )}
        </section>

        {/* Active Goals */}
        <section>
          <h3 className="text-[11px] font-bold uppercase tracking-widest text-stone-400 mb-3 flex items-center gap-2">
            <span className="w-1 h-1 rounded-full bg-stone-300"></span>
            Active Goals
          </h3>
          <div className="flex flex-wrap gap-2">
            {briefing.active_goals && briefing.active_goals.length > 0 ? (
              briefing.active_goals.map((goal, idx) => (
                <span
                  key={idx}
                  className="bg-sage-600 text-white px-3 py-1 rounded-full text-[11px] font-bold"
                >
                  {goal}
                </span>
              ))
            ) : (
              <p className="text-sm text-stone-400 italic">No goals defined.</p>
            )}
          </div>
        </section>

        {/* Food Preferences */}
        <section className="space-y-4">
          <h3 className="text-[11px] font-bold uppercase tracking-widest text-stone-400 flex items-center gap-2">
            <span className="w-1 h-1 rounded-full bg-stone-300"></span>
            Dietary Profile
          </h3>
          <div className="grid grid-cols-1 gap-4 bg-stone-50 rounded-2xl p-5 border border-stone-100">
            {briefing.food_preferences?.likes?.length > 0 && (
              <div>
                <p className="text-[10px] font-bold text-stone-400 uppercase tracking-tighter mb-1">Preferences</p>
                <p className="text-sm text-stone-800 font-medium">{briefing.food_preferences.likes.join(', ')}</p>
              </div>
            )}
            {briefing.food_preferences?.dislikes?.length > 0 && (
              <div>
                <p className="text-[10px] font-bold text-stone-400 uppercase tracking-tighter mb-1">Aversions</p>
                <p className="text-sm text-stone-800 font-medium">{briefing.food_preferences.dislikes.join(', ')}</p>
              </div>
            )}
          </div>
        </section>

        {/* Communication Style */}
        {briefing.communication_style && (
          <section>
            <h3 className="text-[11px] font-bold uppercase tracking-widest text-stone-400 mb-2 flex items-center gap-2">
              <span className="w-1 h-1 rounded-full bg-stone-300"></span>
              Coach's Guide
            </h3>
            <p className="text-sm text-stone-700 leading-snug bg-white p-4 rounded-2xl border border-stone-100 shadow-sm">
              {briefing.communication_style}
            </p>
          </section>
        )}
      </div>

      {/* Footer */}
      <div className="px-6 py-4 bg-stone-50 border-t border-stone-200 flex items-center justify-between text-[10px] font-bold text-stone-400 uppercase tracking-widest">
        <span>Updated {new Date(briefing.last_updated).toLocaleDateString()}</span>
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>
          Synced with Healthie
        </div>
      </div>
    </div>
  );
}
