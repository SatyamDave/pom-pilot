import { useState } from 'react';
import { Sparkles, Copy, RotateCcw, Check, AlertTriangle } from 'lucide-react';

export function ResponseWorkspace({ briefing, onGenerateDraft, draft, loading, error }) {
  const [message, setMessage] = useState('');
  const [tone, setTone] = useState('encouraging');
  const [editedDraft, setEditedDraft] = useState('');
  const [copied, setCopied] = useState(false);

  const handleGenerate = () => {
    if (!message.trim()) return;
    onGenerateDraft(message, tone);
    setEditedDraft('');
  };

  const handleCopy = () => {
    const textToCopy = editedDraft || draft?.draft || '';
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleRegenerate = () => {
    onGenerateDraft(message, tone);
    setEditedDraft('');
  };

  // Update edited draft when new draft arrives
  if (draft && !editedDraft && draft.draft !== editedDraft) {
    setEditedDraft(draft.draft);
  }

  const canGenerate = message.trim() && briefing && !loading;

  return (
    <div className="bg-white rounded-lg border border-stone-200 p-6">
      <h2 className="text-lg font-bold text-stone-900 mb-4">Response Workspace</h2>

      {/* Patient Message Input */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-stone-700 mb-2">
          Patient Message
        </label>
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Paste the patient's message here... (e.g., 'I had a burger and fries for lunch')"
          className="w-full px-3 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-sage-500 focus:border-sage-500 outline-none resize-none"
          rows={3}
          disabled={!briefing}
        />
      </div>

      {/* Tone Selector */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-stone-700 mb-2">
          Response Tone
        </label>
        <div className="flex gap-2">
          {[
            { value: 'encouraging', label: 'Encouraging' },
            { value: 'direct', label: 'Direct' },
            { value: 'educational', label: 'Educational' },
          ].map((option) => (
            <button
              key={option.value}
              onClick={() => setTone(option.value)}
              className={`px-4 py-2 rounded-lg font-medium text-sm transition-colors ${
                tone === option.value
                  ? 'bg-sage-600 text-white'
                  : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
              }`}
              disabled={loading}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {/* Generate Button */}
      <button
        onClick={handleGenerate}
        disabled={!canGenerate}
        className={`w-full flex items-center justify-center gap-2 px-6 py-3 rounded-lg font-medium transition-colors ${
          canGenerate
            ? 'bg-sage-600 hover:bg-sage-700 text-white'
            : 'bg-stone-200 text-stone-400 cursor-not-allowed'
        }`}
      >
        {loading ? (
          <>
            <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
            <span>Generating...</span>
          </>
        ) : (
          <>
            <Sparkles className="w-4 h-4" />
            <span>Generate Draft</span>
          </>
        )}
      </button>

      {/* Error State */}
      {error && (
        <div className="mt-4 p-3 bg-pom-50 border border-pom-200 rounded-lg">
          <p className="text-sm text-pom-700">{error}</p>
        </div>
      )}

      {/* Draft Output */}
      {draft && (
        <div className="mt-6 space-y-4">
          <div className="border-t border-stone-200 pt-4">
            <label className="block text-sm font-medium text-stone-700 mb-2">
              Draft Response (editable)
            </label>
            <textarea
              value={editedDraft}
              onChange={(e) => setEditedDraft(e.target.value)}
              className="w-full px-3 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-sage-500 focus:border-sage-500 outline-none resize-none"
              rows={4}
            />
          </div>

          {/* Context Used */}
          {draft.context_used && draft.context_used.length > 0 && (
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-stone-400 mb-2">
                Context Used
              </h4>
              <div className="flex flex-wrap gap-2">
                {draft.context_used.map((context, idx) => (
                  <span
                    key={idx}
                    className="bg-stone-100 text-stone-600 px-2 py-0.5 rounded-md text-xs font-mono"
                  >
                    {context}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Warnings */}
          {draft.warnings && draft.warnings.length > 0 && (
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
                <div className="flex-1">
                  <h4 className="text-sm font-medium text-amber-900 mb-1">Warnings</h4>
                  <ul className="space-y-1">
                    {draft.warnings.map((warning, idx) => (
                      <li key={idx} className="text-sm text-amber-700">
                        {warning}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-2">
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
                  <span>Copy Draft</span>
                </>
              )}
            </button>
            <button
              onClick={handleRegenerate}
              disabled={loading}
              className="flex items-center gap-2 px-4 py-2 bg-stone-100 hover:bg-stone-200 text-stone-700 rounded-lg font-medium text-sm transition-colors disabled:opacity-50"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Regenerate</span>
            </button>
          </div>
        </div>
      )}

      {!briefing && (
        <div className="mt-4 text-center text-sm text-stone-400 italic">
          Select a patient to enable response drafting
        </div>
      )}
    </div>
  );
}
