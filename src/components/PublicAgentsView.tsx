// src/components/PublicAgentsView.tsx
import React, { useState } from 'react';
import { Search, Phone, Mail, MessageSquare, ExternalLink, UserCheck } from 'lucide-react';
import { Practitioner } from '../types';

interface PublicAgentsViewProps {
  practitioners: Practitioner[];
}

export const PublicAgentsView: React.FC<PublicAgentsViewProps> = ({
  practitioners
}) => {
  const [search, setSearch] = useState('');
  const [branch, setBranch] = useState('ALL');
  const [province, setProvince] = useState('ALL');

  const branches = Array.from(new Set(practitioners.map(p => p.branchName))).filter(Boolean);
  const provinces = Array.from(new Set(practitioners.map(p => p.province))).filter(Boolean);

  const filtered = practitioners.filter(p => {
    const matchesSearch = p.fullName.toLowerCase().includes(search.toLowerCase()) ||
                          p.branchName.toLowerCase().includes(search.toLowerCase()) ||
                          p.province.toLowerCase().includes(search.toLowerCase()) ||
                          p.jobTitle.toLowerCase().includes(search.toLowerCase());
    const matchesBranch = branch === 'ALL' || p.branchName === branch;
    const matchesProvince = province === 'ALL' || p.province === province;
    return matchesSearch && matchesBranch && matchesProvince;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-white">Our Property Practitioners</h1>
        <p className="text-xs text-neutral-400 mt-1">
          Meet our accredited estate agents and property practitioners across Gauteng, Free State, North West, and Coastal branches.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search practitioner by name, branch, or province..."
            className="w-full bg-neutral-900 border border-neutral-800 rounded-lg pl-9 pr-3 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-400"
          />
        </div>

        <select
          value={branch}
          onChange={(e) => setBranch(e.target.value)}
          className="bg-neutral-900 border border-neutral-800 rounded-lg px-3 py-2 text-xs text-neutral-200 focus:outline-none focus:border-amber-400"
        >
          <option value="ALL">All Branches ({practitioners.length})</option>
          {branches.map((b, i) => (
            <option key={i} value={b}>{b}</option>
          ))}
        </select>

        <select
          value={province}
          onChange={(e) => setProvince(e.target.value)}
          className="bg-neutral-900 border border-neutral-800 rounded-lg px-3 py-2 text-xs text-neutral-200 focus:outline-none focus:border-amber-400"
        >
          <option value="ALL">All Provinces</option>
          {provinces.map((pr, i) => (
            <option key={i} value={pr}>{pr}</option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {filtered.map((prac) => (
          <div
            key={prac.id}
            className="bg-neutral-900 border border-neutral-800 rounded-xl p-4 flex flex-col justify-between hover:border-neutral-700 transition-all text-xs shadow-sm"
          >
            <div>
              <div className="flex items-center space-x-3">
                <img
                  src={prac.photoUrl || 'https://images.prop24.com/319608026/Crop204x306'}
                  alt={prac.fullName}
                  className="w-12 h-12 rounded-full object-cover border border-neutral-700"
                />
                <div>
                  <h3 className="font-bold text-white text-sm">{prac.fullName}</h3>
                  <span className="text-[10px] text-neutral-400 block font-medium">{prac.jobTitle}</span>
                  <div className="flex items-center space-x-1 text-[11px] text-amber-400">
                    <span>{prac.branchName}</span>
                    <span className="text-neutral-600">•</span>
                    <span className="text-emerald-400 font-semibold">{prac.province}</span>
                  </div>
                </div>
              </div>

              <div className="mt-3 text-neutral-400 text-[11px] line-clamp-2">
                {prac.bio}
              </div>

              <div className="mt-3 py-1.5 px-2 bg-neutral-800/60 rounded text-[11px] text-neutral-300 flex justify-between">
                <span>Active Mandates:</span>
                <span className="font-bold text-white">{prac.listingCount} Properties</span>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-neutral-800 flex justify-between items-center text-[11px]">
              <span className="text-neutral-400 font-mono">{prac.phone}</span>
              <div className="flex items-center space-x-2">
                {prac.whatsapp && (
                  <a
                    href={`https://wa.me/${prac.whatsapp.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(`Hi ${prac.fullName}, I am inquiring about properties at Pelser Real Estate.`)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="p-1 rounded bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30"
                    title={`WhatsApp ${prac.fullName}`}
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                  </a>
                )}
                <a
                  href={prac.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-amber-400 hover:text-amber-300 font-semibold flex items-center space-x-1"
                >
                  <span>Profile</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
