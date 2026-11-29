// src/components/PractitionersView.tsx
import React, { useState } from 'react';
import { 
  UserCheck, 
  Search, 
  Building2, 
  Download, 
  Upload, 
  Phone, 
  Mail, 
  MessageSquare, 
  ExternalLink,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  Layers
} from 'lucide-react';
import { Practitioner } from '../types';

interface PractitionersViewProps {
  practitioners: Practitioner[];
  onSelectPractitioner: (practitionerId: string) => void;
  onOpenCloningWizard: () => void;
}

export const PractitionersView: React.FC<PractitionersViewProps> = ({
  practitioners,
  onSelectPractitioner,
  onOpenCloningWizard
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [branchFilter, setBranchFilter] = useState('ALL');
  const [provinceFilter, setProvinceFilter] = useState('ALL');
  const [selectedPractitioner, setSelectedPractitioner] = useState<Practitioner | null>(null);

  const branches = Array.from(new Set(practitioners.map(p => p.branchName))).filter(Boolean);
  const provinces = Array.from(new Set(practitioners.map(p => p.province))).filter(Boolean);

  const filtered = practitioners.filter(p => {
    const matchesSearch = p.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          p.sourceId.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          p.branchName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          p.province.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          p.jobTitle.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesBranch = branchFilter === 'ALL' || p.branchName === branchFilter;
    const matchesProvince = provinceFilter === 'ALL' || p.province === provinceFilter;
    return matchesSearch && matchesBranch && matchesProvince;
  });

  const handleExportPackage = (practitioner: Practitioner) => {
    window.open(`/api/practitioners/${practitioner.id}/export-package`, '_blank');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-neutral-800">
        <div>
          <div className="flex items-center space-x-2">
            <span className="px-2.5 py-0.5 rounded bg-amber-400/20 text-amber-300 text-xs font-bold border border-amber-400/30">
              PELSER REAL ESTATE ROSTER
            </span>
            <span className="text-xs text-neutral-400">• Scalable Architecture (All Agents)</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-white mt-1">
            Registered Property Practitioners ({practitioners.length})
          </h2>
          <p className="text-xs text-neutral-400 mt-0.5">
            Full agency directory across Gauteng Central, Free State, North West, and Coastal branches.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={onOpenCloningWizard}
            className="flex items-center space-x-1.5 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white text-xs font-semibold px-4 py-2 rounded-lg shadow-sm"
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Clone Portfolios to ZAP</span>
          </button>
        </div>
      </div>

      {/* Filter Controls */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search practitioner name, ID, or branch..."
            className="w-full bg-neutral-900 border border-neutral-800 rounded-lg pl-9 pr-3 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-400"
          />
        </div>

        <div className="flex items-center space-x-2 flex-wrap gap-y-2">
          <div className="flex items-center space-x-1.5">
            <span className="text-xs text-neutral-400 whitespace-nowrap">Filter Branch:</span>
            <select
              value={branchFilter}
              onChange={(e) => setBranchFilter(e.target.value)}
              className="bg-neutral-900 border border-neutral-800 rounded-lg px-3 py-2 text-xs text-neutral-200 focus:outline-none focus:border-amber-400"
            >
              <option value="ALL">All Branches ({practitioners.length})</option>
              {branches.map((b, i) => (
                <option key={i} value={b}>{b}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center space-x-1.5">
            <span className="text-xs text-neutral-400 whitespace-nowrap">Filter Province:</span>
            <select
              value={provinceFilter}
              onChange={(e) => setProvinceFilter(e.target.value)}
              className="bg-neutral-900 border border-neutral-800 rounded-lg px-3 py-2 text-xs text-neutral-200 focus:outline-none focus:border-amber-400"
            >
              <option value="ALL">All Provinces</option>
              {provinces.map((p, i) => (
                <option key={i} value={p}>{p}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Practitioners Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filtered.map((practitioner) => {
          const isHenco = practitioner.sourceId === 'a475626';
          return (
            <div
              key={practitioner.id}
              className={`bg-neutral-900 border rounded-xl p-4 flex flex-col justify-between transition-all hover:border-amber-500/50 shadow-sm ${
                isHenco ? 'border-amber-500/80 bg-neutral-900/90' : 'border-neutral-800'
              }`}
            >
              <div>
                {/* Top Badge & Avatar */}
                <div className="flex items-start justify-between">
                  <div className="relative">
                    <img
                      src={practitioner.photoUrl || 'https://images.prop24.com/319608026/Crop204x306'}
                      alt={practitioner.fullName}
                      className="w-14 h-14 rounded-full object-cover border-2 border-neutral-700 shadow-sm"
                      onError={(e) => {
                        (e.target as HTMLElement).style.display = 'none';
                      }}
                    />
                    {isHenco && (
                      <span className="absolute -bottom-1 -right-1 bg-amber-400 text-neutral-950 font-bold text-[9px] px-1 rounded-full">
                        #1
                      </span>
                    )}
                  </div>

                  <div className="text-right">
                    <span className="text-[10px] px-2 py-0.5 rounded font-bold uppercase tracking-wider bg-neutral-800 text-neutral-300 border border-neutral-700">
                      {practitioner.sourceId}
                    </span>
                    {isHenco && (
                      <span className="block text-[10px] text-amber-400 font-bold mt-1">
                        GAUTENG MANAGER
                      </span>
                    )}
                  </div>
                </div>

                {/* Details */}
                <div className="mt-3">
                  <h3 className="font-bold text-white text-sm tracking-tight">{practitioner.fullName}</h3>
                  <div className="text-[11px] text-neutral-400 mt-0.5 font-medium">{practitioner.jobTitle}</div>
                  <div className="flex items-center space-x-1.5 mt-1 text-xs">
                    <span className="text-amber-400 font-medium">{practitioner.branchName}</span>
                    <span className="text-neutral-600">•</span>
                    <span className="text-emerald-400 text-[11px] font-semibold">{practitioner.province}</span>
                  </div>
                </div>

                {/* Portfolio stats */}
                <div className="mt-3 py-2 px-3 bg-neutral-800/60 rounded-lg text-xs flex justify-between items-center">
                  <span className="text-neutral-400">Public Mandates:</span>
                  <span className="font-bold text-white">
                    {practitioner.listingCount} Properties
                  </span>
                </div>
              </div>

              {/* Actions & Contacts */}
              <div className="mt-4 pt-3 border-t border-neutral-800/80 flex items-center justify-between text-xs">
                <button
                  onClick={() => setSelectedPractitioner(practitioner)}
                  className="text-amber-400 hover:text-amber-300 font-semibold text-[11px]"
                >
                  View Details
                </button>

                <div className="flex items-center space-x-1.5">
                  <button
                    onClick={() => handleExportPackage(practitioner)}
                    className="p-1.5 rounded bg-neutral-800 hover:bg-neutral-700 text-neutral-300"
                    title="Export Portable Practitioner Package (.json)"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </button>
                  <a
                    href={practitioner.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="p-1.5 rounded bg-neutral-800 hover:bg-neutral-700 text-neutral-300"
                    title="Open Pelser Profile"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Practitioner Modal */}
      {selectedPractitioner && (
        <div className="fixed inset-0 bg-neutral-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
              <div className="flex items-center space-x-3">
                <img
                  src={selectedPractitioner.photoUrl}
                  alt={selectedPractitioner.fullName}
                  className="w-10 h-10 rounded-full object-cover border border-neutral-700"
                />
                <div>
                  <h3 className="text-base font-bold text-white">{selectedPractitioner.fullName}</h3>
                  <span className="text-xs text-neutral-400 font-mono">ID: {selectedPractitioner.sourceId}</span>
                </div>
              </div>
              <button
                onClick={() => setSelectedPractitioner(null)}
                className="text-neutral-400 hover:text-white text-sm"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="bg-neutral-800/60 p-3 rounded-lg space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-neutral-400">Position:</span>
                  <span className="font-semibold text-white">{selectedPractitioner.position}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-400">Branch Entity:</span>
                  <span className="font-semibold text-white">{selectedPractitioner.branchName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-400">Province:</span>
                  <span className="font-semibold text-emerald-400">{selectedPractitioner.province}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-400">Active Listings:</span>
                  <span className="font-bold text-amber-400">{selectedPractitioner.listingCount} Properties</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-400">Direct Phone:</span>
                  <span className="font-mono text-white">{selectedPractitioner.phone}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-400">Email:</span>
                  <span className="text-white">{selectedPractitioner.email}</span>
                </div>
              </div>

              <div>
                <span className="text-neutral-400 font-semibold block mb-1">Biography:</span>
                <p className="text-neutral-300 leading-relaxed bg-neutral-800/40 p-3 rounded-lg text-[11px]">
                  {selectedPractitioner.bio}
                </p>
              </div>

              <div className="pt-2 flex items-center space-x-2">
                <button
                  onClick={() => handleExportPackage(selectedPractitioner)}
                  className="flex-1 py-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 rounded font-semibold text-center flex items-center justify-center space-x-1"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export Package (.json)</span>
                </button>
                <a
                  href={selectedPractitioner.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1 py-2 bg-red-600 hover:bg-red-500 text-white rounded font-semibold text-center block"
                >
                  Open Pelser Source →
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
