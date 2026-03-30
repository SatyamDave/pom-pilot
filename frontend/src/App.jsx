import { useState } from 'react';
import { usePatient } from './hooks/usePatient';
import { PatientSidebar } from './components/PatientSidebar';
import { BriefingCard } from './components/BriefingCard';
import { ResponseWorkspace } from './components/ResponseWorkspace';
import { HandoffSummary } from './components/HandoffSummary';
import { SessionLogs } from './components/SessionLogs';

const VIEWS = [
  { key: 'unified', label: 'Unified View', desc: 'All columns' },
  { key: 'coach',   label: 'Coach Focus',  desc: 'Coaching + Clinical reference' },
  { key: 'clinical',label: 'Clinical Focus',desc: 'Clinical profile + Care coordination' },
];

function App() {
  const {
    patients,
    selectedPatient,
    briefing,
    briefingLoading,
    briefingError,
    draft,
    draftLoading,
    draftError,
    handoff,
    handoffLoading,
    handoffError,
    selectPatient,
    fetchBriefing,
    generateDraft,
    generateHandoff,
  } = usePatient();

  const [activeView, setActiveView] = useState('unified');
  const selectedId = selectedPatient?.id;

  // Which columns to show based on active view
  const showClinical    = activeView === 'unified' || activeView === 'clinical';
  const showCoach       = activeView === 'unified' || activeView === 'coach';
  const showCoordination = activeView === 'unified' || activeView === 'clinical';

  // For coach mode, show a condensed clinical sidebar
  const showCoachClinicalRef = activeView === 'coach';

  // Dynamic grid columns
  const gridCols = activeView === 'unified' 
    ? 'xl:grid-cols-3' 
    : 'xl:grid-cols-2';

  return (
    <div className="flex flex-col h-screen bg-stone-50 text-stone-900 font-sans overflow-hidden">
      {/* Header */}
      <header className="h-16 bg-white border-b border-stone-200 flex items-center justify-between px-6 shrink-0 z-10 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-sage-600 rounded-xl flex items-center justify-center text-white text-xl">🍅</div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-sage-900">PomPilot</h1>
            <p className="text-xs font-medium text-stone-500 uppercase tracking-wider">Command Center v2.0</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex bg-stone-100 p-1 rounded-lg border border-stone-200">
            {VIEWS.map((v) => (
              <button
                key={v.key}
                onClick={() => setActiveView(v.key)}
                title={v.desc}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${
                  activeView === v.key
                    ? 'bg-white shadow-sm text-sage-700'
                    : 'text-stone-500 hover:text-stone-700'
                }`}
              >
                {v.label}
              </button>
            ))}
          </div>
          <div className="h-8 w-8 rounded-full bg-sage-100 border border-sage-200 flex items-center justify-center text-sage-700 font-bold text-xs">SD</div>
        </div>
      </header>

      <main className="flex flex-1 overflow-hidden">
        {/* Left Sidebar - Patient Navigation */}
        <PatientSidebar 
          patients={patients} 
          selectedId={selectedId} 
          onSelect={selectPatient} 
        />

        {/* Content Area */}
        <div className="flex-1 overflow-auto bg-stone-50 p-6">
          {!selectedId ? (
            <div className="h-full flex flex-col items-center justify-center text-stone-400 gap-4 opacity-60">
              <div className="text-6xl text-stone-200">🥗</div>
              <p className="text-lg font-medium">Select a patient to begin coaching session</p>
            </div>
          ) : (
            <div className={`grid grid-cols-1 ${gridCols} gap-6 h-full min-w-[800px]`}>
              
              {/* Column 1: RD Ground Truth (Clinical Profile) */}
              {showClinical && (
                <div className="flex flex-col gap-4">
                  <div className="flex items-center gap-2 px-1">
                    <span className="w-2 h-2 rounded-full bg-sage-500"></span>
                    <p className="text-xs font-bold text-stone-500 uppercase tracking-widest">Clinical Profile (RD Truth)</p>
                  </div>
                  <div className="flex-1 overflow-y-auto pr-2">
                    <BriefingCard 
                      briefing={briefing} 
                      loading={briefingLoading}
                      error={briefingError}
                      patientId={selectedId}
                      onRefresh={() => fetchBriefing(selectedId, true)} 
                    />
                  </div>
                </div>
              )}

              {/* Column 2: Intervention Hub (Active Coaching) */}
              {showCoach && (
                <div className={`flex flex-col gap-4 ${activeView === 'coach' ? 'xl:col-span-1' : ''}`}>
                  <div className="flex items-center gap-2 px-1">
                    <span className="w-2 h-2 rounded-full bg-pom-500"></span>
                    <p className="text-xs font-bold text-stone-500 uppercase tracking-widest">Intervention Hub (Coach Workspace)</p>
                  </div>
                  <div className="flex-1 overflow-y-auto pr-2">
                    <ResponseWorkspace
                      briefing={briefing}
                      draft={draft}
                      loading={draftLoading}
                      error={draftError}
                      onGenerate={generateDraft}
                    />
                  </div>
                </div>
              )}

              {/* Coach Focus: Condensed Clinical Reference Panel */}
              {showCoachClinicalRef && (
                <div className="flex flex-col gap-4">
                  <div className="flex items-center gap-2 px-1">
                    <span className="w-2 h-2 rounded-full bg-sage-500"></span>
                    <p className="text-xs font-bold text-stone-500 uppercase tracking-widest">Quick Clinical Reference</p>
                  </div>
                  <div className="flex-1 overflow-y-auto pr-2 flex flex-col gap-4">
                    {/* Condensed briefing — show just the key safety info */}
                    {briefing ? (
                      <div className="bg-white rounded-3xl border border-stone-200 shadow-sm p-5 space-y-4">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 bg-sage-600 rounded-lg flex items-center justify-center text-white text-xs">👤</div>
                          <span className="text-sm font-bold text-sage-900">{briefing.patient_name}</span>
                        </div>
                        
                        {briefing.hard_rules && briefing.hard_rules.length > 0 && (
                          <div>
                            <p className="text-[10px] font-bold uppercase tracking-widest text-red-500 mb-2">⚠ Safety Rules</p>
                            <ul className="space-y-1">
                              {briefing.hard_rules.map((rule, i) => (
                                <li key={i} className="text-xs text-red-800 font-bold bg-red-50 px-3 py-1.5 rounded-lg border border-red-100">
                                  {rule}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {briefing.communication_style && (
                          <div>
                            <p className="text-[10px] font-bold uppercase tracking-widest text-stone-400 mb-2">Coach's Guide</p>
                            <p className="text-xs text-stone-600 leading-relaxed italic bg-stone-50 p-3 rounded-xl border border-stone-100">
                              {briefing.communication_style}
                            </p>
                          </div>
                        )}

                        {briefing.food_preferences?.likes?.length > 0 && (
                          <div>
                            <p className="text-[10px] font-bold uppercase tracking-widest text-stone-400 mb-2">Likes / Safe Foods</p>
                            <p className="text-xs text-stone-600 leading-relaxed">{briefing.food_preferences.likes.join(', ')}</p>
                          </div>
                        )}
                      </div>
                    ) : briefingLoading ? (
                      <div className="bg-white rounded-3xl border border-stone-200 shadow-sm p-8 flex items-center justify-center">
                        <div className="w-6 h-6 border-2 border-sage-200 border-t-sage-600 rounded-full animate-spin"></div>
                      </div>
                    ) : null}
                  </div>
                </div>
              )}

              {/* Column 3: Care Coordination (The Bridge) */}
              {showCoordination && (
                <div className="flex flex-col gap-4">
                  <div className="flex items-center gap-2 px-1">
                    <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                    <p className="text-xs font-bold text-stone-500 uppercase tracking-widest">Care Coordination & History</p>
                  </div>
                  <div className="flex-1 overflow-y-auto pr-2 flex flex-col gap-6">
                    <HandoffSummary
                      briefing={briefing}
                      handoff={handoff}
                      loading={handoffLoading}
                      error={handoffError}
                      onGenerate={generateHandoff}
                    />
                    <SessionLogs 
                      loading={briefingLoading}
                      patientId={selectedId}
                    />
                  </div>
                </div>
              )}

            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default App;
