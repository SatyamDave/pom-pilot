import { usePatient } from './hooks/usePatient';
import { PatientSidebar } from './components/PatientSidebar';
import { BriefingCard } from './components/BriefingCard';
import { ResponseWorkspace } from './components/ResponseWorkspace';
import { HandoffSummary } from './components/HandoffSummary';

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

  return (
    <div className="flex min-h-screen bg-stone-50">
      {/* Sidebar */}
      <PatientSidebar
        patients={patients}
        selectedPatient={selectedPatient}
        onSelectPatient={selectPatient}
      />

      {/* Main Content */}
      <div className="flex-1 ml-60">
        <div className="max-w-5xl mx-auto p-8">
          {!selectedPatient ? (
            <div className="text-center py-20">
              <div className="text-6xl mb-4">🍅</div>
              <h1 className="text-3xl font-bold text-stone-900 mb-2">
                Welcome to PomPilot
              </h1>
              <p className="text-stone-600">
                Select a patient from the sidebar to get started
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Patient Briefing Card */}
              <BriefingCard
                briefing={briefing}
                loading={briefingLoading}
                error={briefingError}
                onRefresh={() => fetchBriefing(selectedPatient.id, true)}
              />

              {/* Response Workspace */}
              <ResponseWorkspace
                briefing={briefing}
                onGenerateDraft={generateDraft}
                draft={draft}
                loading={draftLoading}
                error={draftError}
              />

              {/* Handoff Summary */}
              <HandoffSummary
                briefing={briefing}
                onGenerateHandoff={generateHandoff}
                handoff={handoff}
                loading={handoffLoading}
                error={handoffError}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
