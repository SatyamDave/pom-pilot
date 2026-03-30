import { useState, useMemo } from 'react';
import { Sparkles, Copy, RotateCcw, Check, AlertTriangle, ShieldCheck, ShieldAlert } from 'lucide-react';

// Real safety check: scan draft against hard rules for potential violations
function checkSafety(draftText, hardRules) {
  if (!draftText || !hardRules || hardRules.length === 0) {
    return { status: 'clean', violations: [] };
  }

  const draftLower = draftText.toLowerCase();
  const violations = [];

  // Extract key terms from each hard rule and check if draft mentions them
  // in a way that suggests recommending (not warning against) them
  for (const rule of hardRules) {
    const ruleLower = rule.toLowerCase();

    // Extract food/substance keywords from the rule
    const foodTerms = extractFoodTerms(ruleLower);

    for (const term of foodTerms) {
      if (draftLower.includes(term)) {
        // Check if the draft is warning AGAINST the food (acceptable)
        // vs suggesting or endorsing it (violation)
        const context = getTermContext(draftLower, term);
        const isWarning = /avoid|don't|shouldn't|careful|limit|reduce|instead of|rather than|swap|replace/i.test(context);

        if (!isWarning) {
          violations.push({
            rule: rule,
            term: term,
            type: 'potential_conflict'
          });
        }
      }
    }
  }

  return {
    status: violations.length > 0 ? 'warning' : 'clean',
    violations
  };
}

function extractFoodTerms(ruleText) {
  // Common food-related terms to look for in hard rules
  const commonFoods = [
    'beef', 'pork', 'meat', 'dairy', 'milk', 'cheese', 'gluten', 'wheat',
    'nuts', 'peanut', 'shellfish', 'fish', 'soy', 'egg', 'corn',
    'sugar', 'caffeine', 'coffee', 'alcohol', 'spicy', 'fried',
    'raw', 'citrus', 'tomato', 'pepper', 'onion', 'garlic',
    'fruit skins', 'fruit skin', 'high-fat', 'high fat', 'low-fiber', 'high-fiber',
    'ginger', 'candy', 'candies', 'chocolate', 'ice cream',
    'burger', 'steak', 'bacon', 'sausage', 'hot dog',
    'glp-1', 'injection', 'supplement'
  ];

  return commonFoods.filter(food => ruleText.includes(food));
}

function getTermContext(text, term) {
  const idx = text.indexOf(term);
  if (idx === -1) return '';
  const start = Math.max(0, idx - 80);
  const end = Math.min(text.length, idx + term.length + 80);
  return text.slice(start, end);
}


export function ResponseWorkspace({ briefing, onGenerate, draft, loading, error }) {
  const [message, setMessage] = useState('');
  const [tone, setTone] = useState('encouraging');
  const [editedDraft, setEditedDraft] = useState('');
  const [copied, setCopied] = useState(false);

  const handleGenerate = () => {
    if (!message.trim()) return;
    onGenerate(message, tone);
    setEditedDraft('');
  };

  const handleCopy = () => {
    const textToCopy = editedDraft || draft?.draft || '';
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleRegenerate = () => {
    onGenerate(message, tone);
    setEditedDraft('');
  };

  // Update edited draft when new draft arrives
  if (draft && !editedDraft && draft.draft !== editedDraft) {
    setEditedDraft(draft.draft);
  }

  // Real safety check against hard rules
  const safetyResult = useMemo(() => {
    const textToCheck = editedDraft || draft?.draft || '';
    return checkSafety(textToCheck, briefing?.hard_rules);
  }, [editedDraft, draft, briefing?.hard_rules]);

  // Combine LLM warnings with client-side safety check
  const allWarnings = useMemo(() => {
    const warnings = [...(draft?.warnings || [])];
    for (const v of safetyResult.violations) {
      const msg = `Draft may reference "${v.term}" — check against: "${v.rule}"`;
      if (!warnings.includes(msg)) warnings.push(msg);
    }
    return warnings;
  }, [draft?.warnings, safetyResult]);

  const canGenerate = message.trim() && briefing && !loading;
  const hasSafetyIssue = safetyResult.status === 'warning' || allWarnings.length > 0;

  return (
    <div className="flex flex-col gap-6 h-full">
      {/* Active Workspace Card */}
      <div className="bg-white rounded-3xl border border-stone-200 shadow-sm overflow-hidden flex flex-col">
        <div className="bg-pom-50 px-6 py-4 border-b border-pom-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-pom-600 rounded-lg flex items-center justify-center text-white">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-pom-900 leading-tight">Intervention Hub</h2>
              <p className="text-[10px] font-bold text-pom-600 uppercase tracking-wider">Coach Active Session</p>
            </div>
          </div>
          {draft && (
            hasSafetyIssue ? (
              <div className="flex items-center gap-2 px-3 py-1 bg-amber-50 rounded-full border border-amber-200">
                <ShieldAlert className="w-3 h-3 text-amber-600" />
                <span className="text-[10px] font-bold text-amber-700 uppercase tracking-wide">Review Required</span>
              </div>
            ) : (
              <div className="flex items-center gap-2 px-3 py-1 bg-green-50 rounded-full border border-green-100">
                <ShieldCheck className="w-3 h-3 text-green-600" />
                <span className="text-[10px] font-bold text-green-700 uppercase tracking-wide">Safety Checked</span>
              </div>
            )
          )}
        </div>

        <div className="p-6 space-y-6">
          {/* Patient Message Input */}
          <section>
            <label className="block text-[11px] font-bold uppercase tracking-widest text-stone-400 mb-3">
              Incoming Message
            </label>
            <div className="relative">
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Paste the patient's message here... (e.g., 'I've been feeling bloated after the beef burger')"
                className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-2xl focus:ring-2 focus:ring-pom-500 focus:border-pom-500 outline-none resize-none text-sm text-stone-800 placeholder:text-stone-400 min-h-[100px] transition-all"
                disabled={!briefing || loading}
              />
            </div>
          </section>

          {/* Configuration Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <section>
              <label className="block text-[11px] font-bold uppercase tracking-widest text-stone-400 mb-3">
                Intervention Tone
              </label>
              <select 
                value={tone}
                onChange={(e) => setTone(e.target.value)}
                className="w-full px-4 py-2 bg-white border border-stone-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-pom-500 outline-none appearance-none"
                disabled={loading}
              >
                <option value="encouraging">Encouraging (High Empathy)</option>
                <option value="educational">Educational (Clinical Focus)</option>
                <option value="direct">Direct (Action Oriented)</option>
              </select>
            </section>
            <section className="flex flex-col justify-end">
              <button
                onClick={handleGenerate}
                disabled={!canGenerate}
                className={`w-full h-10 flex items-center justify-center gap-2 rounded-xl font-bold text-xs uppercase tracking-widest transition-all ${
                  canGenerate
                    ? 'bg-pom-600 hover:bg-pom-700 text-white shadow-md shadow-pom-100 active:scale-[0.98]'
                    : 'bg-stone-100 text-stone-400 cursor-not-allowed'
                }`}
              >
                {loading ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Generate Intervention</span>
                  </>
                )}
              </button>
            </section>
          </div>
        </div>
      </div>

      {/* Error display */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-4 text-sm text-red-700">
          <p className="font-bold text-xs uppercase tracking-wider text-red-500 mb-1">Generation Error</p>
          {error}
        </div>
      )}

      {/* Result Section */}
      {draft && (
        <div className="bg-white rounded-3xl border border-stone-200 shadow-sm overflow-hidden flex flex-col">
          <div className="px-6 py-4 flex items-center justify-between border-b border-stone-100">
             <div className="flex items-center gap-2">
               <div className={`w-6 h-6 rounded flex items-center justify-center ${hasSafetyIssue ? 'bg-amber-100' : 'bg-sage-100'}`}>
                 {hasSafetyIssue ? (
                   <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                 ) : (
                   <Check className="w-3.5 h-3.5 text-sage-600" />
                 )}
               </div>
               <span className="text-xs font-bold text-stone-500 uppercase tracking-widest">
                 {hasSafetyIssue ? 'Draft — Review Before Sending' : 'Draft Ready'}
               </span>
             </div>
             <div className="flex gap-2">
               <button 
                 onClick={handleCopy}
                 className="p-2 text-stone-400 hover:text-pom-600 hover:bg-pom-50 rounded-lg transition-all"
                 title="Copy to Clipboard"
               >
                 {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
               </button>
               <button 
                 onClick={handleRegenerate}
                 className="p-2 text-stone-400 hover:text-stone-600 hover:bg-stone-50 rounded-lg transition-all"
                 title="Regenerate"
               >
                 <RotateCcw className="w-4 h-4" />
               </button>
             </div>
          </div>
          
          <div className="p-6 space-y-6">
            {/* Safety Warning Banner */}
            {hasSafetyIssue && (
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3">
                <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-bold text-amber-800 uppercase tracking-wider mb-1">Safety Review Required</p>
                  <p className="text-xs text-amber-700 leading-relaxed">
                    This draft may reference restricted items. Please review against the patient's hard rules before sending.
                  </p>
                </div>
              </div>
            )}

            <textarea
              value={editedDraft}
              onChange={(e) => setEditedDraft(e.target.value)}
              className={`w-full px-4 py-4 border rounded-2xl focus:ring-2 outline-none resize-none text-sm text-stone-800 leading-relaxed min-h-[160px] ${
                hasSafetyIssue 
                  ? 'bg-amber-50/30 border-amber-200 focus:ring-amber-400' 
                  : 'bg-sage-50/30 border-sage-100 focus:ring-sage-500'
              }`}
            />

            {/* AI Reasoning Metadata */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-stone-100">
              <section>
                <h4 className="text-[10px] font-bold uppercase tracking-widest text-stone-400 mb-3">
                  Context Used
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {(draft.context_used || []).map((ctx, i) => (
                    <span key={i} className="px-2 py-1 bg-sage-100 text-sage-700 text-[10px] font-bold rounded uppercase">
                      {ctx}
                    </span>
                  ))}
                </div>
              </section>
              
              {allWarnings.length > 0 && (
                <section>
                  <h4 className="text-[10px] font-bold uppercase tracking-widest text-amber-500 mb-3">
                    Safety Flags
                  </h4>
                  <div className="space-y-1.5">
                    {allWarnings.map((w, i) => (
                      <div key={i} className="flex items-start gap-2 text-[11px] text-amber-700 font-medium">
                        <AlertTriangle className="w-3 h-3 shrink-0 mt-0.5" />
                        <span>{w}</span>
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </div>
            
            <p className="text-[10px] text-stone-400 text-center italic">
              AI-generated draft — review and edit before sending. Coach makes the final call.
            </p>
          </div>
        </div>
      )}

      {!briefing && !loading && (
        <div className="flex-1 flex flex-col items-center justify-center p-12 border-2 border-dashed border-stone-200 rounded-3xl opacity-50">
          <div className="w-12 h-12 bg-stone-100 rounded-full mb-4 flex items-center justify-center text-stone-400">
            <Sparkles className="w-6 h-6" />
          </div>
          <p className="text-sm font-medium text-stone-500">Workspace Pending Patient Selection</p>
        </div>
      )}
    </div>
  );
}
