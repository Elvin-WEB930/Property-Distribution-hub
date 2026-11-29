// src/components/LeadsManagerView.tsx
import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Plus, 
  Search, 
  Phone, 
  Mail, 
  MessageSquare, 
  Calendar, 
  DollarSign, 
  CheckCircle2, 
  Clock, 
  UserCheck, 
  Filter, 
  ArrowRight, 
  X,
  Building
} from 'lucide-react';
import { Lead, LeadStage, Practitioner } from '../types';

interface LeadsManagerViewProps {
  practitioners: PractitionersProps[];
}

interface PractitionersProps {
  id: string;
  fullName: string;
  displayName: string;
  phone: string;
  mobile: string;
  whatsapp: string;
  email: string;
  branchName: string;
}

const STAGES: { id: LeadStage; label: string; color: string }[] = [
  { id: 'NEW', label: 'New Inquiries', color: 'border-blue-500/40 text-blue-400 bg-blue-500/10' },
  { id: 'CONTACTED', label: 'Contacted', color: 'border-indigo-500/40 text-indigo-400 bg-indigo-500/10' },
  { id: 'QUALIFIED', label: 'Qualified (Pre-Approved)', color: 'border-emerald-500/40 text-emerald-400 bg-emerald-500/10' },
  { id: 'VIEWING', label: 'Viewing Scheduled', color: 'border-purple-500/40 text-purple-400 bg-purple-500/10' },
  { id: 'OFFER', label: 'Offer Received', color: 'border-amber-500/40 text-amber-400 bg-amber-500/10' },
  { id: 'NEGOTIATION', label: 'In Negotiation', color: 'border-orange-500/40 text-orange-400 bg-orange-500/10' },
  { id: 'CONVERTED', label: 'Deal Closed', color: 'border-emerald-500 text-emerald-300 bg-emerald-500/20' },
  { id: 'LOST', label: 'Archived / Lost', color: 'border-neutral-700 text-neutral-500 bg-neutral-900' }
];

export const LeadsManagerView: React.FC<LeadsManagerViewProps> = ({ practitioners }) => {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'KANBAN' | 'LIST'>('KANBAN');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  
  // New Lead Form State
  const [newLead, setNewLead] = useState<Partial<Lead>>({
    name: '',
    email: '',
    phone: '',
    source: 'WEBSITE',
    budget: 1500000,
    formattedBudget: 'R 1,500,000',
    preferredArea: 'Johannesburg South',
    propertyType: 'House',
    bedrooms: 3,
    notes: '',
    assignedPractitionerId: practitioners[0]?.id || '',
    assignedPractitionerName: practitioners[0]?.fullName || practitioners[0]?.displayName || '',
    status: 'NEW',
    followUpDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  });

  const fetchLeads = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/leads');
      if (res.ok) setLeads(await res.json());
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads();
  }, []);

  const handleCreateLead = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newLead)
      });
      if (res.ok) {
        setIsCreateModalOpen(false);
        fetchLeads();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleStageChange = async (leadId: string, nextStage: LeadStage) => {
    try {
      const res = await fetch(`/api/leads/${leadId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStage })
      });
      if (res.ok) {
        setLeads(prev => prev.map(l => l.id === leadId ? { ...l, status: nextStage } : l));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const filteredLeads = leads.filter(l => 
    l.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    l.phone.includes(searchQuery) ||
    l.preferredArea?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    l.assignedPractitionerName?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Header Banner */}
      <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="px-2.5 py-0.5 rounded bg-blue-500/20 text-blue-400 text-xs font-bold border border-blue-500/30 flex items-center space-x-1">
              <Users className="w-3.5 h-3.5" />
              <span>PELSER CRM</span>
            </span>
            <span className="text-xs text-neutral-400">• Lead Acquisition & Pipeline Management</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-white mt-1">
            Buyer, Seller & Tenant Leads CRM
          </h2>
          <p className="text-xs text-neutral-400 max-w-2xl mt-0.5">
            Track inquiries from Website, WhatsApp, Property24, and Private Property. Assign practitioners and manage follow-ups.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => setViewMode(viewMode === 'KANBAN' ? 'LIST' : 'KANBAN')}
            className="px-3 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-xs font-semibold border border-neutral-700 cursor-pointer"
          >
            {viewMode === 'KANBAN' ? 'List View' : 'Kanban Pipeline'}
          </button>

          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="flex items-center space-x-1.5 bg-[#C8102E] hover:bg-[#A60D26] text-white font-bold text-xs px-4 py-2 rounded-xl shadow-md cursor-pointer transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Lead</span>
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="flex items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search leads by name, phone, area, practitioner..."
            className="w-full bg-neutral-900 border border-neutral-800 rounded-lg pl-9 pr-3 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-[#C8102E]"
          />
        </div>
        <span className="text-xs text-neutral-400">Total Leads: {filteredLeads.length}</span>
      </div>

      {/* Kanban Pipeline View */}
      {viewMode === 'KANBAN' ? (
        <div className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-4 gap-4 overflow-x-auto pb-4">
          {STAGES.filter(s => s.id !== 'LOST').map(stage => {
            const stageLeads = filteredLeads.filter(l => l.status === stage.id);
            return (
              <div key={stage.id} className="bg-neutral-950 border border-neutral-800 rounded-2xl p-4 flex flex-col space-y-3 min-w-[260px]">
                <div className="flex items-center justify-between pb-2 border-b border-neutral-800">
                  <span className={`text-[11px] font-bold px-2 py-0.5 rounded border ${stage.color}`}>
                    {stage.label}
                  </span>
                  <span className="text-xs font-bold text-neutral-400">{stageLeads.length}</span>
                </div>

                <div className="space-y-3 flex-1 overflow-y-auto max-h-[600px]">
                  {stageLeads.length === 0 ? (
                    <div className="text-center py-8 text-neutral-600 text-xs">No leads in stage</div>
                  ) : (
                    stageLeads.map(lead => (
                      <div key={lead.id} className="p-3.5 bg-neutral-900 border border-neutral-800 rounded-xl space-y-2.5 shadow-sm hover:border-neutral-700 transition-colors">
                        <div className="flex items-start justify-between">
                          <div>
                            <span className="font-bold text-white text-xs block">{lead.name}</span>
                            <span className="text-[10px] text-neutral-400">{lead.source} • {lead.preferredArea}</span>
                          </div>
                          {lead.budget && (
                            <span className="text-[10px] font-mono font-bold text-emerald-400">
                              {lead.formattedBudget || `R ${lead.budget.toLocaleString()}`}
                            </span>
                          )}
                        </div>

                        {lead.interestedPropertyTitle && (
                          <div className="text-[11px] text-neutral-300 font-medium truncate bg-neutral-950 p-1.5 rounded border border-neutral-800">
                            {lead.interestedPropertyTitle}
                          </div>
                        )}

                        <div className="text-[11px] text-neutral-400 line-clamp-2">
                          {lead.notes}
                        </div>

                        {/* Contact quick actions */}
                        <div className="pt-2 border-t border-neutral-800/80 flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            {lead.phone && (
                              <a
                                href={`https://wa.me/${lead.phone.replace(/[^0-9]/g, '')}`}
                                target="_blank"
                                rel="noreferrer"
                                className="p-1 rounded bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30"
                                title="WhatsApp"
                              >
                                <MessageSquare className="w-3 h-3" />
                              </a>
                            )}
                            {lead.phone && (
                              <a
                                href={`tel:${lead.phone}`}
                                className="p-1 rounded bg-neutral-800 text-neutral-300 hover:text-white"
                                title="Call"
                              >
                                <Phone className="w-3 h-3" />
                              </a>
                            )}
                            {lead.email && (
                              <a
                                href={`mailto:${lead.email}`}
                                className="p-1 rounded bg-neutral-800 text-neutral-300 hover:text-white"
                                title="Email"
                              >
                                <Mail className="w-3 h-3" />
                              </a>
                            )}
                          </div>

                          {/* Stage Advance Dropdown */}
                          <select
                            value={lead.status}
                            onChange={(e) => handleStageChange(lead.id, e.target.value as LeadStage)}
                            className="bg-neutral-800 text-[10px] text-neutral-200 rounded px-1.5 py-1 border border-neutral-700 focus:outline-none"
                          >
                            {STAGES.map(s => (
                              <option key={s.id} value={s.id}>{s.label}</option>
                            ))}
                          </select>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* List View */
        <div className="bg-neutral-900 border border-neutral-800 rounded-2xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-neutral-800 text-left text-xs">
              <thead className="bg-neutral-950/80 text-neutral-400 font-semibold uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="px-4 py-3">Lead Name</th>
                  <th className="px-4 py-3">Contact</th>
                  <th className="px-4 py-3">Source & Area</th>
                  <th className="px-4 py-3">Budget</th>
                  <th className="px-4 py-3">Assigned Practitioner</th>
                  <th className="px-4 py-3">Pipeline Stage</th>
                  <th className="px-4 py-3">Follow-Up</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-800/60">
                {filteredLeads.map(lead => (
                  <tr key={lead.id} className="hover:bg-neutral-800/40">
                    <td className="px-4 py-3 whitespace-nowrap font-bold text-white">
                      {lead.name}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-neutral-300">
                      <div>{lead.phone}</div>
                      <div className="text-[10px] text-neutral-500">{lead.email}</div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className="font-semibold text-neutral-200">{lead.source}</span>
                      <div className="text-[10px] text-neutral-400">{lead.preferredArea}</div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap font-mono font-bold text-emerald-400">
                      {lead.formattedBudget || `R ${lead.budget?.toLocaleString()}`}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-neutral-300">
                      {lead.assignedPractitionerName}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-neutral-800 border border-neutral-700 text-neutral-200">
                        {lead.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-neutral-400 font-mono text-[11px]">
                      {lead.followUpDate || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create Lead Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-neutral-900 border border-neutral-700 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl space-y-4">
            <div className="px-6 py-4 border-b border-neutral-800 flex items-center justify-between bg-neutral-950">
              <h3 className="font-bold text-white text-sm">Add New Property Lead</h3>
              <button onClick={() => setIsCreateModalOpen(false)} className="text-neutral-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateLead} className="p-6 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-neutral-300 font-medium">Lead Full Name:</label>
                  <input
                    type="text"
                    required
                    value={newLead.name}
                    onChange={e => setNewLead({ ...newLead, name: e.target.value })}
                    placeholder="e.g. Sindi Ndlovu"
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#C8102E]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-neutral-300 font-medium">Mobile Phone:</label>
                  <input
                    type="tel"
                    required
                    value={newLead.phone}
                    onChange={e => setNewLead({ ...newLead, phone: e.target.value })}
                    placeholder="+27 82 000 0000"
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#C8102E]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-neutral-300 font-medium">Email Address:</label>
                  <input
                    type="email"
                    value={newLead.email}
                    onChange={e => setNewLead({ ...newLead, email: e.target.value })}
                    placeholder="sindi@gmail.com"
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#C8102E]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-neutral-300 font-medium">Lead Source:</label>
                  <select
                    value={newLead.source}
                    onChange={e => setNewLead({ ...newLead, source: e.target.value as any })}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#C8102E]"
                  >
                    <option value="WEBSITE">Website Portal</option>
                    <option value="WHATSAPP">WhatsApp Direct</option>
                    <option value="PROPERTY24">Property24 Ingest</option>
                    <option value="PRIVATE_PROPERTY">Private Property Ingest</option>
                    <option value="REFERRAL">Client Referral</option>
                    <option value="WALK_IN">Branch Walk-In</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-neutral-300 font-medium">Buyer Budget (ZAR):</label>
                  <input
                    type="number"
                    value={newLead.budget}
                    onChange={e => setNewLead({ 
                      ...newLead, 
                      budget: Number(e.target.value),
                      formattedBudget: `R ${Number(e.target.value).toLocaleString()}`
                    })}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#C8102E]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-neutral-300 font-medium">Preferred Suburb / Area:</label>
                  <input
                    type="text"
                    value={newLead.preferredArea}
                    onChange={e => setNewLead({ ...newLead, preferredArea: e.target.value })}
                    placeholder="Randburg, Johannesburg South"
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#C8102E]"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-neutral-300 font-medium">Assigned Pelser Practitioner:</label>
                <select
                  value={newLead.assignedPractitionerId}
                  onChange={e => {
                    const pr = practitioners.find(x => x.id === e.target.value);
                    setNewLead({
                      ...newLead,
                      assignedPractitionerId: e.target.value,
                      assignedPractitionerName: pr?.fullName || pr?.displayName || ''
                    });
                  }}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#C8102E]"
                >
                  {practitioners.map(pr => (
                    <option key={pr.id} value={pr.id}>{pr.fullName || pr.displayName} ({pr.branchName})</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-neutral-300 font-medium">Inquiry Notes:</label>
                <textarea
                  rows={3}
                  value={newLead.notes}
                  onChange={e => setNewLead({ ...newLead, notes: e.target.value })}
                  placeholder="Client requirements, finance pre-approval status..."
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-lg p-3 text-white focus:outline-none focus:border-[#C8102E]"
                />
              </div>

              <div className="pt-3 border-t border-neutral-800 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-white font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-[#C8102E] hover:bg-[#A60D26] text-white font-bold shadow-md cursor-pointer"
                >
                  Save Lead
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
