export function PatientSidebar({ patients, selectedPatient, onSelectPatient }) {
  return (
    <div className="w-60 bg-stone-50 border-r border-stone-200 flex flex-col h-screen fixed left-0 top-0">
      <div className="p-4 border-b border-stone-200">
        <h1 className="text-xl font-bold text-stone-900 flex items-center gap-2">
          <span>🍅</span>
          <span>PomPilot</span>
        </h1>
        <p className="text-xs text-stone-500 mt-1">Food Coach Command Center</p>
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className="p-3">
          <div className="text-xs font-semibold uppercase tracking-wider text-stone-400 mb-2 px-2">
            Patients
          </div>
          <div className="space-y-1">
            {patients.map((patient) => (
              <button
                key={patient.id}
                onClick={() => onSelectPatient(patient.id)}
                className={`w-full text-left px-3 py-2 rounded-lg transition-colors ${
                  selectedPatient?.id === patient.id
                    ? 'bg-sage-100 border-l-2 border-sage-600 text-sage-900'
                    : 'hover:bg-stone-100 text-stone-700'
                }`}
              >
                <div className="font-medium text-sm">
                  {patient.first_name} {patient.last_name}
                </div>
                <div className="text-xs font-mono text-stone-400">
                  ID: {patient.id}
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
