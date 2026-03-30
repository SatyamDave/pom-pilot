import { RefreshCw, User } from 'lucide-react';

export function BriefingCard({ briefing, loading, error, onRefresh }) {
  if (loading) {
    return (
      <div className="bg-white rounded-lg border border-stone-200 p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-stone-200 rounded w-1/3"></div>
          <div className="space-y-2">
            <div className="h-4 bg-stone-200 rounded"></div>
            <div className="h-4 bg-stone-200 rounded w-5/6"></div>
          </div>
        </div>
        <p className="text-sm text-stone-500 mt-4">Extracting patient profile from charting notes...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg border border-pom-200 p-6">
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
    <div className="bg-white rounded-lg border border-stone-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <User className="w-5 h-5 text-stone-400" />
          <h2 className="text-lg font-bold text-stone-900">{briefing.patient_name}</h2>
        </div>
        <button
          onClick={onRefresh}
          className="flex items-center gap-1 px-3 py-1.5 text-sm text-stone-600 hover:text-stone-900 hover:bg-stone-100 rounded-md transition-colors"
          title="Refresh from source"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh</span>
        </button>
      </div>

      {/* Active Goals */}
      <div className="mb-5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-400 mb-2">
          Active Goals
        </h3>
        {briefing.active_goals && briefing.active_goals.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {briefing.active_goals.map((goal, idx) => (
              <span
                key={idx}
                className="bg-sage-100 text-sage-700 px-2 py-0.5 rounded-md text-sm font-medium"
              >
                {goal}
              </span>
            ))}
          </div>
        ) : (
          <p className="text-sm text-stone-400 italic">No active goals specified</p>
        )}
      </div>

      {/* Hard Rules */}
      <div className="mb-5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-400 mb-2">
          Hard Rules / Restrictions
        </h3>
        {briefing.hard_rules && briefing.hard_rules.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {briefing.hard_rules.map((rule, idx) => (
              <span
                key={idx}
                className="bg-pom-100 text-pom-700 px-2 py-0.5 rounded-md text-sm font-medium border border-pom-300"
              >
                {rule}
              </span>
            ))}
          </div>
        ) : (
          <p className="text-sm text-stone-400 italic">No hard restrictions</p>
        )}
      </div>

      {/* Food Preferences */}
      <div className="mb-5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-400 mb-2">
          Food Preferences
        </h3>
        <div className="space-y-2 text-sm">
          {briefing.food_preferences?.likes && briefing.food_preferences.likes.length > 0 && (
            <div>
              <span className="text-stone-500 font-medium">Likes:</span>{' '}
              <span className="text-stone-700">{briefing.food_preferences.likes.join(', ')}</span>
            </div>
          )}
          {briefing.food_preferences?.dislikes && briefing.food_preferences.dislikes.length > 0 && (
            <div>
              <span className="text-stone-500 font-medium">Dislikes:</span>{' '}
              <span className="text-stone-700">{briefing.food_preferences.dislikes.join(', ')}</span>
            </div>
          )}
          {briefing.food_preferences?.cooking_habits && (
            <div>
              <span className="text-stone-500 font-medium">Cooking:</span>{' '}
              <span className="text-stone-700">{briefing.food_preferences.cooking_habits}</span>
            </div>
          )}
          {briefing.food_preferences?.dietary_patterns && (
            <div>
              <span className="text-stone-500 font-medium">Patterns:</span>{' '}
              <span className="text-stone-700">{briefing.food_preferences.dietary_patterns}</span>
            </div>
          )}
        </div>
      </div>

      {/* Communication Style */}
      {briefing.communication_style && (
        <div className="mb-5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-400 mb-2">
            Communication Style
          </h3>
          <p className="text-sm text-stone-700">{briefing.communication_style}</p>
        </div>
      )}

      {/* Recent Dietitian Items */}
      {briefing.recent_dietitian_items && briefing.recent_dietitian_items.length > 0 && (
        <div className="mb-5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-400 mb-2">
            Recent Dietitian Topics
          </h3>
          <ul className="space-y-1">
            {briefing.recent_dietitian_items.map((item, idx) => (
              <li key={idx} className="text-sm text-stone-700 flex items-start gap-2">
                <span className="text-stone-400">•</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Compliance Snapshot */}
      {briefing.compliance_snapshot && (
        <div className="mb-5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-400 mb-2">
            Compliance Snapshot
          </h3>
          <p className="text-sm text-stone-700">{briefing.compliance_snapshot}</p>
        </div>
      )}

      {/* Key Health Context */}
      {briefing.key_health_context && (
        <div className="mb-5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-400 mb-2">
            Key Health Context
          </h3>
          <p className="text-sm text-stone-700">{briefing.key_health_context}</p>
        </div>
      )}

      {/* Footer */}
      <div className="mt-6 pt-4 border-t border-stone-200 flex items-center justify-between">
        <span className="text-xs font-mono text-stone-400">
          Last updated: {new Date(briefing.last_updated).toLocaleString()}
        </span>
        <span className="text-xs bg-sage-50 text-sage-700 px-2 py-1 rounded font-mono">
          Cached
        </span>
      </div>
    </div>
  );
}
