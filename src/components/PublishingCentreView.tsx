// src/components/PublishingCentreView.tsx
import React, { useState, useEffect } from 'react';
import { 
  Send, 
  Globe, 
  RefreshCw, 
  CheckCircle2, 
  AlertTriangle, 
  ExternalLink, 
  Layers, 
  Search, 
  Filter, 
  FileCode, 
  Download, 
  Copy, 
  Check, 
  Info,
  Clock,
  ShieldCheck,
  ArrowRight
} from 'lucide-react';
import { Property, ConnectorConfig, PropertyDistributionRecord, DistributionHistoryLog } from '../types';

interface PublishingCentreViewProps {
  properties: Property[];
  onOpenCloningWizard: () => void;
  onRefreshProperties: () => void;
}

export const PublishingCentreView: React.FC<PublishingCentreViewProps> = ({
  properties,
  onOpenCloningWizard,
  onRefreshProperties
}) => {
  const [platforms, setPlatforms] = useState<ConnectorConfig[]>([]);
  const [distributionRecords, setDistributionRecords] = useState<PropertyDistributionRecord[]>([]);
  const [historyLogs, setHistoryLogs] = useState<DistributionHistoryLog[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPropertyIds, setSelectedPropertyIds] = useState<string[]>([]);
  const [selectedPortals, setSelectedPortals] = useState<string[]>(['zap_hub', 'generic_feed']);
  const [syncingAll, setSyncingAll] = useState(false);
  const [distributing, setDistributing] = useState(false);
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const [copiedFeed, setCopiedFeed] = useState<string | null>(null);

  const fetchSyndicationData = async () => {
    try {
      setLoading(true);
      const [platRes, recsRes, histRes] = await Promise.all([
        fetch('/api/distribution/platforms'),
        fetch('/api/distribution/records'),
        fetch('/api/distribution/history')
      ]);
      if (platRes.ok) setPlatforms(await platRes.json());
      if (recsRes.ok) setDistributionRecords(await recsRes.json());
      if (histRes.ok) setHistoryLogs(await histRes.json());
    } catch (err) {
      console.error('Error fetching publishing data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSyndicationData();
  }, []);

  const handlePublishSelected = async () => {
    if (selectedPropertyIds.length === 0) return;
    try {
      setDistributing(true);
      setActionMessage(null);
      const res = await fetch('/api/distribution/distribute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          propertyIds: selectedPropertyIds,
          portalIds: selectedPortals,
          user: 'Pelser Publishing Operator'
        })
      });
      const data = await res.json();
      setActionMessage(`Distribution executed across ${selectedPortals.length} platforms.`);
      fetchSyndicationData();
      onRefreshProperties();
    } catch (err) {
      console.error(err);
    } finally {
      setDistributing(false);
    }
  };

  const handleUpdateAllSynchronized = async () => {
    try {
      setSyncingAll(true);
      setActionMessage(null);
      const res = await fetch('/api/distribution/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user: 'Pelser Master Sync' })
      });
      const data = await res.json();
      setActionMessage(`Updated ${data.updatedCount || 0} active external listings.`);
      fetchSyndicationData();
    } catch (err) {
      console.error(err);
    } finally {
      setSyncingAll(false);
    }
  };

  const handleCopyFeed = (url: string, name: string) => {
    const full = `${window.location.origin}${url}`;
    navigator.clipboard.writeText(full);
    setCopiedFeed(name);
    setTimeout(() => setCopiedFeed(null), 3000);
  };

  const filteredProperties = properties.filter(p => 
    p.masterReference.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.suburb.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.practitionerName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Top Header Banner */}
      <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="px-2.5 py-0.5 rounded bg-red-500/20 text-[#C8102E] text-xs font-bold border border-red-500/30 flex items-center space-x-1">
                <Globe className="w-3.5 h-3.5" />
                <span>PELSER ONE PUBLISHING CENTRE</span>
              </span>
              <span className="text-xs text-neutral-400">• Enter Once, Distribute Everywhere</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white mt-1">
              Multi-Portal Syndication & Distribution Matrix
            </h2>
            <p className="text-xs text-neutral-400 max-w-3xl mt-1">
              Pelser Real Estate maintains the canonical master record. Authorized destination portals (Property24, Private Property, ZAP Hub, MyRoof, and Future Aggregators) receive synchronized listing updates through dedicated modular connectors.
            </p>
          </div>

          <div className="flex items-center space-x-2 flex-wrap gap-y-2">
            <button
              onClick={handleUpdateAllSynchronized}
              disabled={syncingAll}
              className="flex items-center space-x-1.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-semibold px-3.5 py-2.5 rounded-xl border border-neutral-700 cursor-pointer disabled:opacity-50 transition-all"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncingAll ? 'animate-spin' : ''}`} />
              <span>{syncingAll ? 'Synchronizing...' : 'Update All Connected'}</span>
            </button>

            <button
              onClick={onOpenCloningWizard}
              className="flex items-center space-x-1.5 bg-gradient-to-r from-red-600 to-[#C8102E] hover:from-red-500 hover:to-red-600 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-md cursor-pointer transition-all"
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Multi-Portal Wizard</span>
            </button>
          </div>
        </div>

        {/* Action feedback message */}
        {actionMessage && (
          <div className="p-3 bg-emerald-950/60 border border-emerald-500/40 rounded-xl text-emerald-200 text-xs flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
            <span>{actionMessage}</span>
          </div>
        )}

        {/* 4 Architecture KPIs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
          <div className="bg-neutral-950/70 border border-neutral-800 rounded-xl p-3">
            <span className="text-[11px] text-neutral-400">Master Properties</span>
            <div className="text-xl font-black text-white mt-0.5">{properties.length}</div>
            <div className="text-[10px] text-neutral-500">Pelser Single Source</div>
          </div>

          <div className="bg-neutral-950/70 border border-neutral-800 rounded-xl p-3">
            <span className="text-[11px] text-neutral-400">Active Connectors</span>
            <div className="text-xl font-black text-emerald-400 mt-0.5">
              {platforms.filter(p => p.status === 'CONNECTED').length} Connected
            </div>
            <div className="text-[10px] text-neutral-500">ZAP Hub & Feeds live</div>
          </div>

          <div className="bg-neutral-950/70 border border-neutral-800 rounded-xl p-3">
            <span className="text-[11px] text-neutral-400">Awaiting Portal Setup</span>
            <div className="text-xl font-black text-amber-400 mt-0.5">
              {platforms.filter(p => p.status !== 'CONNECTED').length} Portals
            </div>
            <div className="text-[10px] text-neutral-500">Property24 & Private Property</div>
          </div>

          <div className="bg-neutral-950/70 border border-neutral-800 rounded-xl p-3">
            <span className="text-[11px] text-neutral-400">Real-Time Syndication Feeds</span>
            <div className="text-xl font-black text-blue-400 mt-0.5">XML / JSON / CSV</div>
            <div className="text-[10px] text-neutral-500">Universal Aggregators</div>
          </div>
        </div>
      </div>

      {/* Live Syndication Feeds Quick Access */}
      <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <FileCode className="w-4 h-4 text-[#C8102E]" />
            <h3 className="font-bold text-white text-xs uppercase tracking-wider">
              Automated Partner Feeds (Real-Time Ingestion)
            </h3>
          </div>
          <span className="text-[10px] text-neutral-500">Instant Updates on Master Changes</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="p-3 bg-neutral-950 rounded-xl border border-neutral-800 flex items-center justify-between">
            <div>
              <span className="font-bold text-white block">Property24 XML Feed</span>
              <span className="text-[10px] text-neutral-500">Spec 2.0 • Agency #38222</span>
            </div>
            <div className="flex items-center space-x-1.5">
              <button
                onClick={() => handleCopyFeed('/api/distribution/feeds/property24.xml', 'P24')}
                className="p-1.5 rounded bg-neutral-800 hover:bg-neutral-700 text-neutral-300"
                title="Copy XML Feed URL"
              >
                {copiedFeed === 'P24' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
              <a
                href="/api/distribution/feeds/property24.xml"
                target="_blank"
                rel="noreferrer"
                className="p-1.5 rounded bg-[#C8102E] text-white"
                title="Open XML"
              >
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          <div className="p-3 bg-neutral-950 rounded-xl border border-neutral-800 flex items-center justify-between">
            <div>
              <span className="font-bold text-white block">Private Property JSON Feed</span>
              <span className="text-[10px] text-neutral-500">REST Schema • High Res Photos</span>
            </div>
            <div className="flex items-center space-x-1.5">
              <button
                onClick={() => handleCopyFeed('/api/distribution/feeds/privateproperty.json', 'PP')}
                className="p-1.5 rounded bg-neutral-800 hover:bg-neutral-700 text-neutral-300"
                title="Copy JSON Feed URL"
              >
                {copiedFeed === 'PP' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
              <a
                href="/api/distribution/feeds/privateproperty.json"
                target="_blank"
                rel="noreferrer"
                className="p-1.5 rounded bg-amber-500 text-neutral-950 font-bold"
                title="Open JSON"
              >
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          <div className="p-3 bg-neutral-950 rounded-xl border border-neutral-800 flex items-center justify-between">
            <div>
              <span className="font-bold text-white block">CSV Spreadsheet Export</span>
              <span className="text-[10px] text-neutral-500">Excel / Universal CRM</span>
            </div>
            <a
              href="/api/distribution/feeds/properties.csv"
              className="px-2.5 py-1.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-bold flex items-center space-x-1"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download</span>
            </a>
          </div>
        </div>
      </div>

      {/* Publishing Table Controls */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search property reference, title, suburb..."
            className="w-full bg-neutral-900 border border-neutral-800 rounded-lg pl-9 pr-3 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-[#C8102E]"
          />
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => {
              setSelectedPropertyIds(
                selectedPropertyIds.length === properties.length ? [] : properties.map(p => p.id)
              );
            }}
            className="px-3 py-2 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-xs font-semibold cursor-pointer"
          >
            {selectedPropertyIds.length === properties.length ? 'Deselect All' : `Select All (${properties.length})`}
          </button>

          <button
            disabled={selectedPropertyIds.length === 0 || distributing}
            onClick={handlePublishSelected}
            className="flex items-center space-x-1.5 bg-[#C8102E] hover:bg-[#A60D26] disabled:opacity-40 text-white text-xs font-bold px-4 py-2 rounded-lg cursor-pointer transition-all shadow-md"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Publish Selected ({selectedPropertyIds.length})</span>
          </button>
        </div>
      </div>

      {/* Main Publishing Matrix Table */}
      <div className="bg-neutral-900 border border-neutral-800 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-neutral-800 text-left text-xs">
            <thead className="bg-neutral-950/80 text-neutral-400 font-semibold uppercase tracking-wider text-[10px]">
              <tr>
                <th className="px-4 py-3 w-8">
                  <input
                    type="checkbox"
                    checked={selectedPropertyIds.length > 0 && selectedPropertyIds.length === properties.length}
                    onChange={() => {
                      setSelectedPropertyIds(
                        selectedPropertyIds.length === properties.length ? [] : properties.map(p => p.id)
                      );
                    }}
                    className="accent-[#C8102E]"
                  />
                </th>
                <th className="px-4 py-3">Master Reference</th>
                <th className="px-4 py-3">Listing Details</th>
                <th className="px-4 py-3">Property24</th>
                <th className="px-4 py-3">Private Property</th>
                <th className="px-4 py-3">ZAP Hub</th>
                <th className="px-4 py-3">MyRoof</th>
                <th className="px-4 py-3">Universal Feeds</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800/60">
              {filteredProperties.map(prop => {
                const isSelected = selectedPropertyIds.includes(prop.id);
                const zapRec = distributionRecords.find(r => r.masterPropertyId === prop.id && r.portalId === 'zap_hub');
                const p24Rec = distributionRecords.find(r => r.masterPropertyId === prop.id && r.portalId === 'property24');
                const ppRec = distributionRecords.find(r => r.masterPropertyId === prop.id && r.portalId === 'private_property');
                const mrRec = distributionRecords.find(r => r.masterPropertyId === prop.id && r.portalId === 'myroof');

                return (
                  <tr key={prop.id} className="hover:bg-neutral-800/40 transition-colors">
                    <td className="px-4 py-3">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => {
                          setSelectedPropertyIds(prev => 
                            isSelected ? prev.filter(id => id !== prop.id) : [...prev, prop.id]
                          );
                        }}
                        className="accent-[#C8102E]"
                      />
                    </td>

                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className="font-mono font-bold text-amber-400 bg-neutral-800 px-2 py-0.5 rounded border border-neutral-700">
                        {prop.masterReference}
                      </span>
                      <div className="text-[10px] text-neutral-400 font-mono mt-0.5">
                        Pelser: {prop.pelserRef || prop.sourceId}
                      </div>
                    </td>

                    <td className="px-4 py-3 max-w-xs">
                      <div className="font-bold text-white truncate">{prop.title}</div>
                      <div className="text-[11px] text-neutral-400 flex items-center space-x-1.5 mt-0.5">
                        <span className="font-black text-[#C8102E]">{prop.formattedPrice}</span>
                        <span>•</span>
                        <span>{prop.suburb}, {prop.city}</span>
                      </div>
                    </td>

                    {/* Property24 Status */}
                    <td className="px-4 py-3 whitespace-nowrap">
                      {p24Rec && p24Rec.status === 'PUBLISHED' ? (
                        <span className="text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded text-[10px] border border-emerald-500/20">
                          ✓ Published
                        </span>
                      ) : (
                        <span className="text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded text-[10px] border border-amber-500/20">
                          Awaiting Credentials (In XML)
                        </span>
                      )}
                    </td>

                    {/* Private Property Status */}
                    <td className="px-4 py-3 whitespace-nowrap">
                      {ppRec && ppRec.status === 'PUBLISHED' ? (
                        <span className="text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded text-[10px] border border-emerald-500/20">
                          ✓ Published
                        </span>
                      ) : (
                        <span className="text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded text-[10px] border border-amber-500/20">
                          Awaiting Credentials (In JSON)
                        </span>
                      )}
                    </td>

                    {/* ZAP Hub Status */}
                    <td className="px-4 py-3 whitespace-nowrap">
                      {zapRec && zapRec.status === 'PUBLISHED' ? (
                        <span className="text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded text-[10px] border border-emerald-500/20 flex items-center space-x-1">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>{zapRec.destinationPropertyId || 'DRAFT_CREATED'}</span>
                        </span>
                      ) : (
                        <span className="text-neutral-400 text-[10px]">
                          Ready to Clone
                        </span>
                      )}
                    </td>

                    {/* MyRoof Status */}
                    <td className="px-4 py-3 whitespace-nowrap">
                      {mrRec && mrRec.status === 'PUBLISHED' ? (
                        <span className="text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded text-[10px] border border-emerald-500/20">
                          ✓ Published
                        </span>
                      ) : (
                        <span className="text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded text-[10px] border border-amber-500/20">
                          Awaiting Setup
                        </span>
                      )}
                    </td>

                    {/* Universal Feeds */}
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className="text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded text-[10px] font-bold border border-blue-500/20">
                        ✓ In Live Feeds
                      </span>
                    </td>

                    <td className="px-4 py-3 whitespace-nowrap text-right">
                      <button
                        onClick={() => {
                          setSelectedPropertyIds([prop.id]);
                          handlePublishSelected();
                        }}
                        className="text-xs text-white font-bold bg-[#C8102E] hover:bg-[#A60D26] px-3 py-1 rounded-lg cursor-pointer transition-colors"
                      >
                        Publish
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
