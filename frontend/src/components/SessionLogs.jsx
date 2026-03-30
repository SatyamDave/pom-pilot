import { useState, useEffect } from 'react';
import { ScrollText, ExternalLink, ChevronDown, ChevronRight } from 'lucide-react';

export function SessionLogs({ loading: parentLoading, patientId }) {
  const [notes, setNotes] = useState([]);
  const [notesLoading, setNotesLoading] = useState(false);
  const [expandedNote, setExpandedNote] = useState(null);

  // Fetch real notes from Healthie when patient changes
  useEffect(() => {
    if (!patientId) return;
    
    async function fetchNotes() {
      setNotesLoading(true);
      try {
        const response = await fetch(`/api/patients/${patientId}/raw-notes`);
        if (!response.ok) throw new Error('Failed to fetch notes');
        const data = await response.json();
        setNotes(data.notes || []);
      } catch (error) {
        console.error('Error fetching session logs:', error);
        setNotes([]);
      } finally {
        setNotesLoading(false);
      }
    }

    fetchNotes();
  }, [patientId]);

  const isLoading = parentLoading || notesLoading;

  return (
    <div className="bg-white rounded-3xl border border-stone-200 shadow-sm overflow-hidden flex flex-col">
      <div className="px-6 py-4 border-b border-stone-100 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ScrollText className="w-4 h-4 text-stone-400" />
          <h3 className="text-[11px] font-bold uppercase tracking-widest text-stone-500">
            Healthie Charting Notes
          </h3>
          {!isLoading && notes.length > 0 && (
            <span className="px-1.5 py-0.5 bg-stone-100 text-stone-500 text-[9px] font-bold rounded-full">
              {notes.length}
            </span>
          )}
        </div>
        <a 
          href={`https://staging.gethealthie.com/patients/${patientId}`}
          target="_blank"
          rel="noopener noreferrer"
          className="p-1 px-2 text-[10px] font-bold text-stone-400 hover:text-stone-600 hover:bg-stone-50 rounded transition-all flex items-center gap-1"
        >
          View in Healthie
          <ExternalLink className="w-2.5 h-2.5" />
        </a>
      </div>

      <div className="p-6 space-y-3">
        {isLoading ? (
          <div className="space-y-3 animate-pulse">
            {[1, 2].map(i => (
              <div key={i} className="h-20 bg-stone-50 rounded-2xl"></div>
            ))}
          </div>
        ) : notes.length === 0 ? (
          <div className="text-center py-6 text-stone-400">
            <p className="text-sm font-medium">No charting notes found</p>
          </div>
        ) : (
          notes.map((note, idx) => (
            <div 
              key={idx} 
              className="group bg-stone-50 hover:bg-white rounded-2xl border border-stone-100 hover:border-stone-200 transition-all overflow-hidden"
            >
              {/* Note Header */}
              <button
                onClick={() => setExpandedNote(expandedNote === idx ? null : idx)}
                className="w-full p-4 flex justify-between items-start text-left"
              >
                <div className="flex-1 min-w-0">
                  <span className="text-[10px] font-bold text-sage-600 uppercase tracking-tighter">
                    {new Date(note.created_at).toLocaleDateString('en-US', { 
                      month: 'short', day: 'numeric', year: 'numeric' 
                    })}
                  </span>
                  <p className="text-xs font-bold text-stone-800 mt-0.5 truncate">
                    {note.form_name || 'Clinical Note'}
                  </p>
                  {expandedNote !== idx && (
                    <p className="text-[11px] text-stone-500 leading-relaxed line-clamp-2 mt-1 italic">
                      "{(note.dietitian_note || note.transcript || '').slice(0, 150)}..."
                    </p>
                  )}
                </div>
                <div className="ml-2 mt-1 text-stone-400">
                  {expandedNote === idx ? (
                    <ChevronDown className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronRight className="w-3.5 h-3.5" />
                  )}
                </div>
              </button>

              {/* Expanded Note Content */}
              {expandedNote === idx && (
                <div className="px-4 pb-4 space-y-3 border-t border-stone-100 pt-3">
                  {note.dietitian_note && (
                    <div>
                      <p className="text-[9px] font-bold text-sage-600 uppercase tracking-widest mb-1">Dietitian Note</p>
                      <p className="text-xs text-stone-700 leading-relaxed whitespace-pre-wrap bg-white p-3 rounded-xl border border-stone-100 max-h-48 overflow-y-auto">
                        {note.dietitian_note}
                      </p>
                    </div>
                  )}
                  {note.transcript && (
                    <div>
                      <p className="text-[9px] font-bold text-blue-600 uppercase tracking-widest mb-1">Session Transcript</p>
                      <p className="text-xs text-stone-600 leading-relaxed whitespace-pre-wrap bg-blue-50/50 p-3 rounded-xl border border-blue-100 max-h-48 overflow-y-auto">
                        {note.transcript}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
