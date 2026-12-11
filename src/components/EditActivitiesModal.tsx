import { useEffect, useState } from 'react';
import { RotateCcw, X } from 'lucide-react';
import { ActivitySet } from '../types/happiness';
import {
  DEFAULT_ACTIVITY_SETS,
  DEFAULT_USER_NAME,
  FIVE_GEAR_SUGGESTIONS,
} from '../data/defaults';

interface EditActivitiesModalProps {
  isOpen: boolean;
  userName: string;
  sets: ActivitySet[];
  onClose: () => void;
  onSave: (nextName: string, nextSets: ActivitySet[]) => void;
}

export function EditActivitiesModal({
  isOpen,
  userName,
  sets,
  onClose,
  onSave,
}: EditActivitiesModalProps) {
  const [draftName, setDraftName] = useState(userName);
  const [draftSets, setDraftSets] = useState<ActivitySet[]>(sets);

  useEffect(() => {
    if (isOpen) {
      setDraftName(userName);
      setDraftSets(
        sets.map((s) => ({
          ...s,
          activities: s.activities.map((a) => ({ ...a })),
        })),
      );
    }
  }, [isOpen, userName, sets]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const updateActivityLabel = (setId: string, activityId: string, value: string) => {
    setDraftSets((prev) =>
      prev.map((set) =>
        set.id !== setId
          ? set
          : {
              ...set,
              activities: set.activities.map((act) =>
                act.id === activityId ? { ...act, label: value } : act,
              ),
            },
      ),
    );
  };

  const handleRestoreDefaults = () => {
    setDraftName(DEFAULT_USER_NAME);
    setDraftSets(
      DEFAULT_ACTIVITY_SETS.map((s) => ({
        ...s,
        activities: s.activities.map((a) => ({ ...a })),
      })),
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedName = draftName.trim() || DEFAULT_USER_NAME;
    const cleanedSets = draftSets.map((set, sIdx) => ({
      ...set,
      activities: set.activities.map((act, aIdx) => ({
        ...act,
        label:
          act.label.trim() ||
          DEFAULT_ACTIVITY_SETS[sIdx]?.activities[aIdx]?.label ||
          act.label,
      })),
    }));
    onSave(cleanedName, cleanedSets);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-stone-900/40 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-activities-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full sm:max-w-2xl max-h-[90vh] flex flex-col rounded-t-3xl sm:rounded-3xl bg-[#FFFCF5] border border-amber-200/80 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-6 py-4 bg-white/90 border-b border-stone-200/80">
          <div>
            <h2
              id="edit-activities-title"
              className="font-display text-xl font-extrabold text-stone-900"
            >
              Personalize your daily habits
            </h2>
            <p className="text-xs text-stone-500 mt-0.5">
              Changes save automatically in your browser.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close editor"
            className="flex items-center justify-center min-h-[44px] min-w-[44px] rounded-xl text-stone-500 hover:text-stone-900 hover:bg-stone-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable body */}
        <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
          <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
            {/* Greeting Name */}
            <div>
              <label
                htmlFor="sunny-user-name"
                className="block text-sm font-semibold text-stone-800 mb-1.5"
              >
                Your name
              </label>
              <input
                id="sunny-user-name"
                type="text"
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                maxLength={60}
                placeholder="Your name"
                className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-white border border-stone-300 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-amber-400"
              />
            </div>

            {/* 4 Sets */}
            <div className="space-y-5">
              {draftSets.map((set) => (
                <div
                  key={set.id}
                  className="rounded-2xl bg-white p-4 border border-stone-200/85 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-base font-bold text-stone-900">
                      <span aria-hidden="true" className="mr-1.5">
                        {set.emoji}
                      </span>
                      Set {set.number} — {set.title}
                    </h3>
                    <span className="text-xs text-stone-500">
                      {set.id === 'purpose' ? 'Any 2 of 3 = 25 pts' : '25 pts total'}
                    </span>
                  </div>

                  <div className="space-y-3">
                    {set.activities.map((activity, idx) => (
                      <div key={activity.id}>
                        <label
                          htmlFor={`act-${activity.id}`}
                          className="block text-xs font-medium text-stone-500 mb-1"
                        >
                          Activity {String.fromCharCode(97 + idx)}
                        </label>
                        <input
                          id={`act-${activity.id}`}
                          type="text"
                          value={activity.label}
                          onChange={(e) =>
                            updateActivityLabel(set.id, activity.id, e.target.value)
                          }
                          maxLength={140}
                          className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-stone-50/70 border border-stone-200 text-sm text-stone-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-amber-400"
                        />

                        {activity.isFiveGear && (
                          <div className="mt-2">
                            <p className="text-[11px] text-stone-500 mb-1.5">
                              Quick wording ideas:
                            </p>
                            <div className="flex flex-wrap gap-1.5">
                              {FIVE_GEAR_SUGGESTIONS.map((suggestion) => (
                                <button
                                  key={suggestion}
                                  type="button"
                                  onClick={() =>
                                    updateActivityLabel(set.id, activity.id, suggestion)
                                  }
                                  className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                                    activity.label === suggestion
                                      ? 'bg-sky-600 text-white'
                                      : 'bg-sky-50 text-sky-900 hover:bg-sky-100'
                                  }`}
                                >
                                  {suggestion}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Sticky Footer */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 bg-white/95 border-t border-stone-200/80">
            <button
              type="button"
              onClick={handleRestoreDefaults}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-semibold text-stone-600 hover:text-stone-900 hover:bg-stone-100 transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Restore defaults
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] px-4 py-2 rounded-xl text-sm font-semibold text-stone-600 hover:bg-stone-100 transition-colors cursor-pointer whitespace-nowrap"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="min-h-[44px] px-5 py-2 rounded-xl bg-amber-500 text-stone-950 text-sm font-bold hover:bg-amber-400 active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
              >
                Save changes
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
