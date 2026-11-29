// src/components/SyncSchedulesView.tsx
import React, { useState, useEffect } from 'react';
import { 
  Calendar, 
  Clock, 
  Play, 
  Pause, 
  Trash2, 
  Plus, 
  CheckCircle2, 
  RefreshCw, 
  ShieldCheck,
  UserCheck,
  Building2
} from 'lucide-react';
import { SyncSchedule, Practitioner } from '../types';

interface SyncSchedulesViewProps {
  practitioners: Practitioner[];
}

export const SyncSchedulesView: React.FC<SyncSchedulesViewProps> = ({
  practitioners
}) => {
  const [schedules, setSchedules] = useState<SyncSchedule[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTargetType, setNewTargetType] = useState<'PRACTITIONER' | 'BRANCH' | 'ALL_PORTFOLIO'>('PRACTITIONER');
  const [newTargetId, setNewTargetId] = useState('PRAC-a475626');
  const [newFrequency, setNewFrequency] = useState<'DAILY' | 'WEEKLY'>('DAILY');
  const [newTimeOfDay, setNewTimeOfDay] = useState('02:00 SAST');
  const [newDayOfWeek, setNewDayOfWeek] = useState('Monday');
  const [autoPushZap, setAutoPushZap] = useState(false);

  const fetchSchedules = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/sync/schedules');
      if (res.ok) {
        const data = await res.json();
        setSchedules(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSchedules();
  }, []);

  const handleToggle = async (id: string) => {
    try {
      const res = await fetch(`/api/sync/schedules/${id}/toggle`, { method: 'PATCH' });
      if (res.ok) {
        fetchSchedules();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/sync/schedules/${id}`, { method: 'DELETE' });
      if (res.ok) {
        fetchSchedules();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleRunNow = async (id: string) => {
    try {
      const res = await fetch(`/api/sync/schedules/${id}/run-now`, { method: 'POST' });
      if (res.ok) {
        fetchSchedules();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleCreateSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    let targetName = 'Full Pelser Real Estate Agency Portfolio';
    if (newTargetType === 'PRACTITIONER') {
      const found = practitioners.find(p => p.id === newTargetId);
      targetName = found ? `${found.fullName} (${found.branchName})` : 'Selected Practitioner';
    } else if (newTargetType === 'BRANCH') {
      targetName = 'Gauteng Central Regional Branch';
    }

    try {
      const res = await fetch('/api/sync/schedules', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetType: newTargetType,
          targetId: newTargetId,
          targetName,
          frequency: newFrequency,
          timeOfDay: newTimeOfDay,
          dayOfWeek: newFrequency === 'WEEKLY' ? newDayOfWeek : undefined,
          syncRules: {
            priceTracking: true,
            mediaRefresh: true,
            statusVerification: true,
            autoPushZapDrafts: autoPushZap
          }
        })
      });
      if (res.ok) {
        setShowAddModal(false);
        fetchSchedules();
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-neutral-800">
        <div>
          <div className="flex items-center space-x-2">
            <span className="px-2.5 py-0.5 rounded bg-amber-400/20 text-amber-300 text-xs font-bold border border-amber-400/30">
              AUTOMATED CADENCE ENGINE
            </span>
            <span className="text-xs text-neutral-400">• Recurring Daily & Weekly Synchronization</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-white mt-1">
            Automated Sync Schedules ({schedules.length})
          </h2>
          <p className="text-xs text-neutral-400 mt-0.5">
            Configure automated sync intervals to reconcile property prices, photos, and statuses for specific practitioners or branches.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center space-x-1.5 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white text-xs font-semibold px-4 py-2.5 rounded-lg shadow-sm"
        >
          <Plus className="w-4 h-4" />
          <span>New Sync Schedule</span>
        </button>
      </div>

      {/* Schedules List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {schedules.map((sch) => (
          <div
            key={sch.id}
            className="bg-neutral-900 border border-neutral-800 rounded-xl p-5 shadow-sm space-y-4 flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] px-2 py-0.5 rounded font-bold uppercase tracking-wider bg-neutral-800 text-neutral-300 border border-neutral-700">
                    {sch.targetType}
                  </span>
                  <h3 className="font-bold text-white text-sm mt-1.5 line-clamp-1">{sch.targetName}</h3>
                </div>
                <button
                  onClick={() => handleToggle(sch.id)}
                  className={`px-2 py-0.5 rounded text-[10px] font-bold tracking-wider uppercase transition-all ${
                    sch.status === 'ACTIVE'
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                      : 'bg-neutral-800 text-neutral-400'
                  }`}
                >
                  {sch.status}
                </button>
              </div>

              <div className="bg-neutral-800/50 p-3 rounded-lg space-y-1 text-xs">
                <div className="flex justify-between">
                  <span className="text-neutral-400">Cadence:</span>
                  <span className="font-bold text-white">{sch.frequency} @ {sch.timeOfDay}</span>
                </div>
                {sch.dayOfWeek && (
                  <div className="flex justify-between">
                    <span className="text-neutral-400">Day:</span>
                    <span className="text-neutral-200">{sch.dayOfWeek}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-neutral-400">Auto-push ZAP:</span>
                  <span className={sch.syncRules.autoPushZapDrafts ? 'text-amber-400 font-bold' : 'text-neutral-400'}>
                    {sch.syncRules.autoPushZapDrafts ? 'Enabled' : 'Review Gate'}
                  </span>
                </div>
                <div className="flex justify-between pt-1 border-t border-neutral-700 text-[11px]">
                  <span className="text-neutral-400">Last Execution:</span>
                  <span className="text-neutral-300 truncate max-w-[140px]">{sch.lastRunResult || 'Pending'}</span>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-neutral-800 flex items-center justify-between text-xs">
              <button
                onClick={() => handleRunNow(sch.id)}
                className="flex items-center space-x-1.5 px-3 py-1.5 bg-neutral-800 hover:bg-neutral-700 text-white rounded font-medium text-xs transition-colors"
              >
                <Play className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                <span>Run Now</span>
              </button>

              <button
                onClick={() => handleDelete(sch.id)}
                className="p-1.5 text-neutral-400 hover:text-red-400 rounded hover:bg-neutral-800"
                title="Delete Schedule"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add Schedule Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-neutral-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateSchedule}
            className="bg-neutral-900 border border-neutral-800 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
              <h3 className="text-base font-bold text-white">Create Automated Sync Schedule</h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="text-neutral-400 hover:text-white text-sm"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="text-neutral-300 font-semibold block mb-1">Target Scope:</label>
                <select
                  value={newTargetType}
                  onChange={(e) => setNewTargetType(e.target.value as any)}
                  className="w-full bg-neutral-800 border border-neutral-700 rounded-lg p-2 text-white focus:outline-none focus:border-amber-400"
                >
                  <option value="PRACTITIONER">Specific Practitioner</option>
                  <option value="BRANCH">Regional Branch</option>
                  <option value="ALL_PORTFOLIO">Entire Agency Portfolio</option>
                </select>
              </div>

              {newTargetType === 'PRACTITIONER' && (
                <div>
                  <label className="text-neutral-300 font-semibold block mb-1">Select Practitioner:</label>
                  <select
                    value={newTargetId}
                    onChange={(e) => setNewTargetId(e.target.value)}
                    className="w-full bg-neutral-800 border border-neutral-700 rounded-lg p-2 text-white focus:outline-none focus:border-amber-400"
                  >
                    {practitioners.map(p => (
                      <option key={p.id} value={p.id}>
                        {p.fullName} ({p.branchName} • {p.listingCount} listings)
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-neutral-300 font-semibold block mb-1">Cadence:</label>
                  <select
                    value={newFrequency}
                    onChange={(e) => setNewFrequency(e.target.value as any)}
                    className="w-full bg-neutral-800 border border-neutral-700 rounded-lg p-2 text-white focus:outline-none focus:border-amber-400"
                  >
                    <option value="DAILY">Daily</option>
                    <option value="WEEKLY">Weekly</option>
                  </select>
                </div>

                <div>
                  <label className="text-neutral-300 font-semibold block mb-1">Execution Time (SAST):</label>
                  <input
                    type="text"
                    value={newTimeOfDay}
                    onChange={(e) => setNewTimeOfDay(e.target.value)}
                    placeholder="e.g. 02:00 SAST"
                    className="w-full bg-neutral-800 border border-neutral-700 rounded-lg p-2 text-white focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              <div className="pt-2">
                <label className="flex items-center space-x-2 text-neutral-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={autoPushZap}
                    onChange={(e) => setAutoPushZap(e.target.checked)}
                    className="accent-amber-400 w-4 h-4 rounded"
                  />
                  <span>Automatically Push Verified Changes to ZAP Drafts</span>
                </label>
              </div>

              <div className="pt-3 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 bg-neutral-800 text-neutral-300 rounded font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold rounded"
                >
                  Save Schedule
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
