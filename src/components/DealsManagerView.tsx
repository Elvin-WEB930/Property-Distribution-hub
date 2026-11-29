// src/components/DealsManagerView.tsx
import React, { useState, useEffect } from 'react';
import { 
  Briefcase, 
  Plus, 
  Search, 
  DollarSign, 
  Calendar, 
  CheckCircle2, 
  Clock, 
  Building2, 
  FileCheck, 
  ArrowRight, 
  X,
  UserCheck
} from 'lucide-react';
import { Deal, DealStage, Property, Practitioner } from '../types';

interface DealsManagerViewProps {
  properties: Property[];
  practitioners: Practitioner[];
}

const DEAL_STAGES: { id: DealStage; label: string; color: string }[] = [
  { id: 'OFFER_RECEIVED', label: 'Offer Received', color: 'border-blue-500/40 text-blue-400 bg-blue-500/10' },
  { id: 'UNDER_REVIEW', label: 'Under Review', color: 'border-indigo-500/40 text-indigo-400 bg-indigo-500/10' },
  { id: 'ACCEPTED', label: 'Offer Accepted', color: 'border-emerald-500/40 text-emerald-400 bg-emerald-500/10' },
  { id: 'SUSPENSIVE_CONDITIONS', label: 'Suspensive Conditions (Bond/72h)', color: 'border-amber-500/40 text-amber-400 bg-amber-500/10' },
  { id: 'FINANCE_APPROVED', label: 'Finance Granted', color: 'border-teal-500/40 text-teal-400 bg-teal-500/10' },
  { id: 'CONVEYANCING', label: 'Lodged at Deeds Office', color: 'border-purple-500/40 text-purple-400 bg-purple-500/10' },
  { id: 'REGISTRATION', label: 'Registration Scheduled', color: 'border-pink-500/40 text-pink-400 bg-pink-500/10' },
  { id: 'COMPLETED', label: 'Registered & Transferred', color: 'border-emerald-500 text-emerald-300 bg-emerald-500/20' }
];

export const DealsManagerView: React.FC<DealsManagerViewProps> = ({ properties, practitioners }) => {
  const [deals, setDeals] = useState<Deal[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [newDeal, setNewDeal] = useState<Partial<Deal>>({
    propertyId: properties[0]?.id || '',
    propertyTitle: properties[0]?.title || '',
    sellerName: 'Cornelis Du Plessis',
    buyerName: 'Themba Khumalo',
    practitionerId: practitioners[0]?.id || '',
    practitionerName: practitioners[0]?.fullName || practitioners[0]?.displayName || '',
    purchasePrice: 1500000,
    formattedPrice: 'R 1,500,000',
    commissionPercentage: 7.0,
    commissionAmount: 105000,
    stage: 'OFFER_RECEIVED',
    suspensiveConditionDate: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    conveyancerName: 'Strauss Daly Attorneys',
    conveyancerContact: 'conveyancing@straussdaly.co.za'
  });

  const fetchDeals = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/deals');
      if (res.ok) setDeals(await res.json());
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDeals();
  }, []);

  const handleCreateDeal = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/deals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newDeal)
      });
      if (res.ok) {
        setIsModalOpen(false);
        fetchDeals();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleStageChange = async (dealId: string, nextStage: DealStage) => {
    try {
      const res = await fetch(`/api/deals/${dealId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stage: nextStage })
      });
      if (res.ok) {
        setDeals(prev => prev.map(d => d.id === dealId ? { ...d, stage: nextStage } : d));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const totalPipelineValue = deals.reduce((acc, d) => acc + (d.purchasePrice || 0), 0);
  const totalCommission = deals.reduce((acc, d) => acc + (d.commissionAmount || 0), 0);

  const filteredDeals = deals.filter(d =>
    d.dealReference.toLowerCase().includes(searchQuery.toLowerCase()) ||
    d.propertyTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
    d.buyerName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    d.sellerName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Header Banner */}
      <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="px-2.5 py-0.5 rounded bg-[#C8102E]/20 text-red-300 text-xs font-bold border border-red-500/30 flex items-center space-x-1">
              <Briefcase className="w-3.5 h-3.5 text-[#C8102E]" />
              <span>TRANSACTIONS & CONVEYANCING</span>
            </span>
            <span className="text-xs text-neutral-400">• Offer to Purchase through Registration</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-white mt-1">
            Deals Pipeline & Conveyancing Progress
          </h2>
          <p className="text-xs text-neutral-400 max-w-2xl mt-0.5">
            Monitor OTP acceptances, suspensive bond conditions, conveyancer tracking, and transfer progress.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center space-x-1.5 bg-[#C8102E] hover:bg-[#A60D26] text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-md cursor-pointer transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Record New Deal</span>
        </button>
      </div>

      {/* Pipeline Financial KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-neutral-950 p-4 rounded-xl border border-neutral-800">
          <span className="text-neutral-400 text-xs">Total Pipeline Consideration</span>
          <div className="text-xl font-black text-white mt-1">R {totalPipelineValue.toLocaleString()}</div>
          <span className="text-[10px] text-neutral-500">{deals.length} active transactions</span>
        </div>

        <div className="bg-neutral-950 p-4 rounded-xl border border-neutral-800">
          <span className="text-neutral-400 text-xs">Estimated Agency Commission</span>
          <div className="text-xl font-black text-emerald-400 mt-1">R {totalCommission.toLocaleString()}</div>
          <span className="text-[10px] text-neutral-500">Avg 7.0% brokerage fee</span>
        </div>

        <div className="bg-neutral-950 p-4 rounded-xl border border-neutral-800">
          <span className="text-neutral-400 text-xs">Deeds Office In-Flight</span>
          <div className="text-xl font-black text-purple-400 mt-1">
            {deals.filter(d => d.stage === 'CONVEYANCING' || d.stage === 'REGISTRATION').length} Lodged
          </div>
          <span className="text-[10px] text-neutral-500">Johannesburg & Pretoria Registries</span>
        </div>
      </div>

      {/* Deals Table */}
      <div className="bg-neutral-900 border border-neutral-800 rounded-2xl overflow-hidden shadow-sm">
        <div className="p-4 border-b border-neutral-800 flex items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search deal reference, property, parties..."
              className="w-full bg-neutral-950 border border-neutral-800 rounded-lg pl-9 pr-3 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-[#C8102E]"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-neutral-800 text-left text-xs">
            <thead className="bg-neutral-950/80 text-neutral-400 font-semibold uppercase tracking-wider text-[10px]">
              <tr>
                <th className="px-4 py-3">Deal Reference</th>
                <th className="px-4 py-3">Property</th>
                <th className="px-4 py-3">Seller & Buyer</th>
                <th className="px-4 py-3">Purchase Price</th>
                <th className="px-4 py-3">Commission</th>
                <th className="px-4 py-3">Conveyancer</th>
                <th className="px-4 py-3">Stage</th>
                <th className="px-4 py-3 text-right">Advance Stage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800/60">
              {filteredDeals.map(deal => (
                <tr key={deal.id} className="hover:bg-neutral-800/40">
                  <td className="px-4 py-3 whitespace-nowrap font-mono font-bold text-amber-400">
                    {deal.dealReference}
                  </td>
                  <td className="px-4 py-3 max-w-xs font-semibold text-white truncate">
                    {deal.propertyTitle}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-neutral-300">
                    <div><span className="text-neutral-500">Seller:</span> {deal.sellerName}</div>
                    <div><span className="text-neutral-500">Buyer:</span> {deal.buyerName || 'Pending'}</div>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap font-bold text-white font-mono">
                    {deal.formattedPrice}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap font-mono text-emerald-400 font-semibold">
                    R {deal.commissionAmount?.toLocaleString()} ({deal.commissionPercentage}%)
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-neutral-400">
                    <div>{deal.conveyancerName || 'Strauss Daly'}</div>
                    <div className="text-[10px] text-neutral-500">{deal.suspensiveConditionDate ? `Due: ${deal.suspensiveConditionDate}` : ''}</div>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-neutral-800 border border-neutral-700 text-neutral-200">
                      {deal.stage.replace(/_/g, ' ')}
                    </span>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-right">
                    <select
                      value={deal.stage}
                      onChange={(e) => handleStageChange(deal.id, e.target.value as DealStage)}
                      className="bg-neutral-800 text-[10px] text-neutral-200 rounded px-2 py-1 border border-neutral-700 focus:outline-none"
                    >
                      {DEAL_STAGES.map(s => (
                        <option key={s.id} value={s.id}>{s.label}</option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* New Deal Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-neutral-900 border border-neutral-700 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl space-y-4">
            <div className="px-6 py-4 border-b border-neutral-800 flex items-center justify-between bg-neutral-950">
              <h3 className="font-bold text-white text-sm">Record Real Estate Transaction Deal</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-neutral-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateDeal} className="p-6 space-y-4 text-xs">
              <div className="space-y-1">
                <label className="text-neutral-300 font-medium">Select Subject Property:</label>
                <select
                  value={newDeal.propertyId}
                  onChange={e => {
                    const p = properties.find(x => x.id === e.target.value);
                    const pr = p?.price || 1500000;
                    setNewDeal({
                      ...newDeal,
                      propertyId: e.target.value,
                      propertyTitle: p?.title || '',
                      purchasePrice: pr,
                      formattedPrice: `R ${pr.toLocaleString()}`,
                      commissionAmount: Math.round(pr * 0.07)
                    });
                  }}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#C8102E]"
                >
                  {properties.map(p => (
                    <option key={p.id} value={p.id}>{p.masterReference} — {p.title}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-neutral-300 font-medium">Seller Full Name:</label>
                  <input
                    type="text"
                    required
                    value={newDeal.sellerName}
                    onChange={e => setNewDeal({ ...newDeal, sellerName: e.target.value })}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#C8102E]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-neutral-300 font-medium">Buyer Full Name:</label>
                  <input
                    type="text"
                    required
                    value={newDeal.buyerName}
                    onChange={e => setNewDeal({ ...newDeal, buyerName: e.target.value })}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#C8102E]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-neutral-300 font-medium">Purchase Price (ZAR):</label>
                  <input
                    type="number"
                    value={newDeal.purchasePrice}
                    onChange={e => {
                      const val = Number(e.target.value);
                      const comm = Math.round(val * ((newDeal.commissionPercentage || 7) / 100));
                      setNewDeal({
                        ...newDeal,
                        purchasePrice: val,
                        formattedPrice: `R ${val.toLocaleString()}`,
                        commissionAmount: comm
                      });
                    }}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#C8102E]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-neutral-300 font-medium">Commission %:</label>
                  <input
                    type="number"
                    step="0.5"
                    value={newDeal.commissionPercentage}
                    onChange={e => {
                      const pct = Number(e.target.value);
                      const comm = Math.round((newDeal.purchasePrice || 0) * (pct / 100));
                      setNewDeal({
                        ...newDeal,
                        commissionPercentage: pct,
                        commissionAmount: comm
                      });
                    }}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#C8102E]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-neutral-300 font-medium">Conveyancer Firm:</label>
                  <input
                    type="text"
                    value={newDeal.conveyancerName}
                    onChange={e => setNewDeal({ ...newDeal, conveyancerName: e.target.value })}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#C8102E]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-neutral-300 font-medium">Suspensive Date:</label>
                  <input
                    type="date"
                    value={newDeal.suspensiveConditionDate}
                    onChange={e => setNewDeal({ ...newDeal, suspensiveConditionDate: e.target.value })}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#C8102E]"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-neutral-800 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-white font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-[#C8102E] hover:bg-[#A60D26] text-white font-bold shadow-md cursor-pointer"
                >
                  Save Deal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
