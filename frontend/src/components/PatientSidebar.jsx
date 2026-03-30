export function PatientSidebar({ patients, selectedId, onSelect }) {
  return (
    <div className="w-56 bg-white border-r border-stone-200 flex flex-col shrink-0">
      <div className="flex-1 overflow-y-auto">
        <div className="p-3">
          <div className="text-[10px] font-bold uppercase tracking-widest text-stone-400 mb-3 px-2">
            Patient Panel
          </div>
          <div className="space-y-1">
            {patients.map((patient) => (
              <button
                key={patient.id}
                onClick={() => onSelect(patient.id)}
                className={`w-full text-left px-3 py-2.5 rounded-xl transition-all ${
                  selectedId === patient.id
                    ? 'bg-sage-50 border border-sage-200 text-sage-900 shadow-sm'
                    : 'hover:bg-stone-50 text-stone-600 border border-transparent'
                }`}
              >
                <div className="font-semibold text-sm leading-tight">
                  {patient.first_name} {patient.last_name}
                </div>
                <div className="text-[10px] font-mono text-stone-400 mt-0.5">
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
