// src/components/AuditLogView.tsx
import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  Search, 
  RefreshCw, 
  CheckCircle2, 
  AlertTriangle, 
  Clock, 
  Download,
  Filter
} from 'lucide-react';
import { AuditLog } from '../types';

export const AuditLogView: React.FC = () => {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/audit-logs');
      if (res.ok) {
        const data = await res.json();
        setLogs(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const filtered = logs.filter(l => 
    l.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
    l.user.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (l.property && l.property.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-neutral-800">
        <div>
          <div className="flex items-center space-x-2">
            <span className="px-2.5 py-0.5 rounded bg-amber-400/20 text-amber-300 text-xs font-bold border border-amber-400/30">
              IMMUTABLE AUDIT TRAIL
            </span>
            <span className="text-xs text-neutral-400">• Specification 15 Compliance</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-white mt-1">
            System Audit & Synchronisation Logs ({logs.length})
          </h2>
          <p className="text-xs text-neutral-400 mt-0.5">
            Cryptographically timestamped audit events of imports, cloning runs, and master database modifications.
          </p>
        </div>

        <button
          onClick={fetchLogs}
          className="flex items-center space-x-1.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-semibold px-3.5 py-2 rounded-lg border border-neutral-700"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Audit Trail</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="relative max-w-md">
        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search by action, user, or property reference..."
          className="w-full bg-neutral-900 border border-neutral-800 rounded-lg pl-9 pr-3 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-400"
        />
      </div>

      {/* Logs Table */}
      <div className="bg-neutral-900 border border-neutral-800 rounded-xl overflow-hidden shadow-sm">
        <table className="w-full text-left text-xs text-neutral-300">
          <thead className="bg-neutral-800/80 text-[11px] uppercase tracking-wider text-neutral-400 border-b border-neutral-800">
            <tr>
              <th className="py-3 px-4 font-semibold">Timestamp (SAST)</th>
              <th className="py-3 px-4 font-semibold">User & Role</th>
              <th className="py-3 px-4 font-semibold">Action Performed</th>
              <th className="py-3 px-4 font-semibold">Target / Reference</th>
              <th className="py-3 px-3 font-semibold text-center">Result</th>
              <th className="py-3 px-4 font-semibold">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-800">
            {filtered.map((log) => (
              <tr key={log.id} className="hover:bg-neutral-800/50 transition-colors">
                <td className="py-3 px-4 text-neutral-400 whitespace-nowrap font-mono text-[11px]">
                  {log.timestamp}
                </td>
                <td className="py-3 px-4">
                  <div className="font-bold text-white text-xs">{log.user}</div>
                  <div className="text-[10px] text-amber-400/90">{log.role}</div>
                </td>
                <td className="py-3 px-4 font-semibold text-white">
                  {log.action}
                </td>
                <td className="py-3 px-4 font-mono text-[11px] text-neutral-300">
                  {log.property || 'Portfolio Wide'}
                </td>
                <td className="py-3 px-3 text-center">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    log.result === 'SUCCESS' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-amber-500/10 text-amber-400'
                  }`}>
                    {log.result}
                  </span>
                </td>
                <td className="py-3 px-4 text-neutral-400 text-[11px] max-w-sm truncate">
                  {log.details || '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
