// src/components/DistributionHubView.tsx
import React, { useState, useEffect } from 'react';
import { 
  Layers, 
  ExternalLink, 
  CheckCircle2, 
  Clock, 
  Search, 
  Image as ImageIcon, 
  Video, 
  RefreshCw, 
  ShieldCheck, 
  AlertTriangle, 
  Settings, 
  FileCode, 
  Download, 
  Copy, 
  Check, 
  X, 
  Send, 
  ArrowRight, 
  SlidersHorizontal, 
  Info, 
  Globe, 
  CheckSquare, 
  Square,
  Lock,
  KeyRound,
  FileCheck,
  ChevronRight,
  Sparkles,
  Link,
  Filter
} from 'lucide-react';
import { 
  Property, 
  ConnectorConfig, 
  PropertyDistributionRecord, 
  DistributionHistoryLog, 
  ZapDraft, 
  UserRole 
} from '../types';

interface DistributionHubViewProps {
  properties: Property[];
  zapDrafts: ZapDraft[];
  userRole: UserRole;
  onOpenCloningWizard: () => void;
  onRefreshProperties: () => void;
}

export const DistributionHubView: React.FC<DistributionHubViewProps> = ({
  properties,
  zapDrafts,
  userRole,
  onOpenCloningWizard,
  onRefreshProperties
}) => {
  const [activeTab, setActiveTab] = useState<'PLATFORMS' | 'MATRIX' | 'ZAP_DRAFTS' | 'FEEDS' | 'AUDIT_HISTORY'>('PLATFORMS');
  
  // Data state
  const [platforms, setPlatforms] = useState<ConnectorConfig[]>([]);
  const [distributionRecords, setDistributionRecords] = useState<PropertyDistributionRecord[]>([]);
  const [distributionHistory, setDistributionHistory] = useState<DistributionHistoryLog[]>([]);
  const [loading, setLoading] = useState(false);
  const [testingPlatformId, setTestingPlatformId] = useState<string | null>(null);
  const [testResult, setTestResult] = useState<{ id: string; success: boolean; message: string } | null>(null);

  // Modals state
  const [requirementsModalPlatform, setRequirementsModalPlatform] = useState<ConnectorConfig | null>(null);
  const [configureModalPlatform, setConfigureModalPlatform] = useState<ConnectorConfig | null>(null);
  const [configForm, setConfigForm] = useState({ accountRef: '', apiKey: '', endpointUrl: '', status: '' });
  const [savingConfig, setSavingConfig] = useState(false);

  // Multi-Property Distribution Action Modal
  const [distributionModalOpen, setDistributionModalOpen] = useState(false);
  const [selectedPropertyIds, setSelectedPropertyIds] = useState<string[]>([]);
  const [selectedPortals, setSelectedPortals] = useState<string[]>(['zap_hub']);
  const [distributingInProgress, setDistributingInProgress] = useState(false);
  const [distributionBatchResult, setDistributionBatchResult] = useState<any>(null);

  // Single Property Detail Distribution Modal
  const [inspectProperty, setInspectProperty] = useState<Property | null>(null);

  // Filter & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedFeed, setCopiedFeed] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  const fetchDistributionData = async () => {
    try {
      setLoading(true);
      const [platRes, recsRes, histRes] = await Promise.all([
        fetch('/api/distribution/platforms'),
        fetch('/api/distribution/records'),
        fetch('/api/distribution/history')
      ]);

      if (platRes.ok) setPlatforms(await platRes.json());
      if (recsRes.ok) setDistributionRecords(await recsRes.json());
      if (histRes.ok) setDistributionHistory(await histRes.json());
    } catch (err) {
      console.error('Error fetching distribution hub data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDistributionData();
  }, []);

  const handleTestConnection = async (platformId: string) => {
    try {
      setTestingPlatformId(platformId);
      setTestResult(null);
      const res = await fetch(`/api/distribution/platforms/${platformId}/test`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user: 'ELVINCHI Super Admin' })
      });
      const data = await res.json();
      setTestResult({
        id: platformId,
        success: data.success,
        message: data.message || (data.success ? 'Connection verified successfully.' : 'Connection test failed.')
      });
      fetchDistributionData();
    } catch (err: any) {
      setTestResult({
        id: platformId,
        success: false,
        message: err.message || 'Connection test error.'
      });
    } finally {
      setTestingPlatformId(null);
    }
  };

  const handleSaveConfiguration = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!configureModalPlatform) return;
    try {
      setSavingConfig(true);
      const res = await fetch(`/api/distribution/platforms/${configureModalPlatform.id}/configure`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          accountRef: configForm.accountRef,
          apiKey: configForm.apiKey,
          endpointUrl: configForm.endpointUrl,
          status: configForm.status,
          user: 'ELVINCHI Super Admin'
        })
      });
      if (res.ok) {
        setConfigureModalPlatform(null);
        fetchDistributionData();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSavingConfig(false);
    }
  };

  const handleExecuteDistribution = async () => {
    try {
      setDistributingInProgress(true);
      const res = await fetch('/api/distribution/distribute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          propertyIds: selectedPropertyIds.length === 0 ? 'ALL' : selectedPropertyIds,
          portalIds: selectedPortals,
          user: userRole === 'ELVINCHI_SUPER_ADMIN' ? 'ELVINCHI Super Admin' : 'Pelser Admin'
        })
      });
      if (res.ok) {
        const result = await res.json();
        setDistributionBatchResult(result);
        fetchDistributionData();
        onRefreshProperties();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setDistributingInProgress(false);
    }
  };

  const handleCopyFeedUrl = (feedUrl: string, name: string) => {
    const fullUrl = `${window.location.origin}${feedUrl}`;
    navigator.clipboard.writeText(fullUrl);
    setCopiedFeed(name);
    setTimeout(() => setCopiedFeed(null), 3000);
  };

  // KPIs
  const connectedPlatformsCount = platforms.filter(p => p.status === 'CONNECTED').length;
  const pendingPlatformsCount = platforms.filter(p => p.status !== 'CONNECTED').length;
  const totalPublishedRecords = distributionRecords.filter(r => r.status === 'PUBLISHED').length;

  // Filtered properties for distribution matrix
  const filteredProperties = properties.filter(prop => {
    const matchesSearch = 
      prop.masterReference.toLowerCase().includes(searchQuery.toLowerCase()) ||
      prop.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      prop.suburb.toLowerCase().includes(searchQuery.toLowerCase()) ||
      prop.practitionerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (prop.pelserRef && prop.pelserRef.includes(searchQuery));

    if (!matchesSearch) return false;

    if (statusFilter === 'ALL') return true;
    if (statusFilter === 'ZAP_PUBLISHED') {
      return distributionRecords.some(r => r.masterPropertyId === prop.id && r.portalId === 'zap_hub' && r.status === 'PUBLISHED');
    }
    if (statusFilter === 'UNPUBLISHED') {
      return !distributionRecords.some(r => r.masterPropertyId === prop.id && r.status === 'PUBLISHED');
    }
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Banner */}
      <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="px-2.5 py-0.5 rounded bg-amber-400/20 text-amber-300 text-xs font-bold border border-amber-400/30 flex items-center space-x-1">
                <Globe className="w-3.5 h-3.5" />
                <span>UNIVERSAL PROPERTY CLONING & MULTI-PORTAL DISTRIBUTION ENGINE</span>
              </span>
              <span className="text-xs text-neutral-400">• Single Source of Truth</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white mt-1">
              Pelser Master Property Distribution & Portal Connectors
            </h2>
            <p className="text-xs text-neutral-400 max-w-3xl mt-1">
              Pelser Real Estate master data distributes seamlessly across multiple destinations: ZAP Hub, Property24, MyRoof, and Future Aggregators. The core platform remains the single authority with modular connector adapters.
            </p>
          </div>

          <div className="flex items-center space-x-2 flex-wrap gap-y-2">
            <button
              onClick={() => {
                setSelectedPropertyIds([]);
                setDistributionBatchResult(null);
                setDistributionModalOpen(true);
              }}
              className="flex items-center space-x-1.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-neutral-950 text-xs font-bold px-4 py-2.5 rounded-xl shadow-sm cursor-pointer transition-all"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Distribute to Channels</span>
            </button>

            <button
              onClick={onOpenCloningWizard}
              className="flex items-center space-x-1.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-semibold px-4 py-2.5 rounded-xl border border-neutral-700 cursor-pointer transition-all"
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Cloning Wizard</span>
            </button>
          </div>
        </div>

        {/* 5 Architecture KPIs */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 pt-2">
          <div className="bg-neutral-950/70 border border-neutral-800 rounded-xl p-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-neutral-400 font-medium">Connected Portals</span>
              <Globe className="w-3.5 h-3.5 text-emerald-400" />
            </div>
            <div className="text-xl font-black text-emerald-400 mt-1">{connectedPlatformsCount} Active</div>
            <div className="text-[10px] text-neutral-500 mt-0.5">ZAP Hub & Feeds live</div>
          </div>

          <div className="bg-neutral-950/70 border border-neutral-800 rounded-xl p-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-neutral-400 font-medium">Awaiting Integration</span>
              <Lock className="w-3.5 h-3.5 text-amber-400" />
            </div>
            <div className="text-xl font-black text-amber-400 mt-1">{pendingPlatformsCount} Portals</div>
            <div className="text-[10px] text-neutral-500 mt-0.5">Property24 & MyRoof</div>
          </div>

          <div className="bg-neutral-950/70 border border-neutral-800 rounded-xl p-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-neutral-400 font-medium">Master Properties</span>
              <FileCheck className="w-3.5 h-3.5 text-neutral-400" />
            </div>
            <div className="text-xl font-black text-white mt-1">{properties.length}</div>
            <div className="text-[10px] text-neutral-500 mt-0.5">Pelser Source of Truth</div>
          </div>

          <div className="bg-neutral-950/70 border border-neutral-800 rounded-xl p-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-neutral-400 font-medium">Channel Records</span>
              <Layers className="w-3.5 h-3.5 text-teal-400" />
            </div>
            <div className="text-xl font-black text-teal-300 mt-1">{totalPublishedRecords}</div>
            <div className="text-[10px] text-neutral-500 mt-0.5">Pre-staged & Syndicated</div>
          </div>

          <div className="bg-neutral-950/70 border border-neutral-800 rounded-xl p-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-neutral-400 font-medium">Live Syndication Feeds</span>
              <FileCode className="w-3.5 h-3.5 text-blue-400" />
            </div>
            <div className="text-xl font-black text-blue-400 mt-1">XML / JSON / CSV</div>
            <div className="text-[10px] text-neutral-500 mt-0.5">Open & Future-Ready</div>
          </div>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="border-b border-neutral-800 flex items-center space-x-2 overflow-x-auto text-xs font-semibold">
        <button
          onClick={() => setActiveTab('PLATFORMS')}
          className={`px-4 py-2.5 border-b-2 transition-all cursor-pointer whitespace-nowrap flex items-center space-x-2 ${
            activeTab === 'PLATFORMS'
              ? 'border-amber-400 text-amber-400'
              : 'border-transparent text-neutral-400 hover:text-white'
          }`}
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span>Platforms & Connectors ({platforms.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('MATRIX')}
          className={`px-4 py-2.5 border-b-2 transition-all cursor-pointer whitespace-nowrap flex items-center space-x-2 ${
            activeTab === 'MATRIX'
              ? 'border-amber-400 text-amber-400'
              : 'border-transparent text-neutral-400 hover:text-white'
          }`}
        >
          <Globe className="w-3.5 h-3.5" />
          <span>Property Distribution Matrix ({properties.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('ZAP_DRAFTS')}
          className={`px-4 py-2.5 border-b-2 transition-all cursor-pointer whitespace-nowrap flex items-center space-x-2 ${
            activeTab === 'ZAP_DRAFTS'
              ? 'border-amber-400 text-amber-400'
              : 'border-transparent text-neutral-400 hover:text-white'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>ZAP Hub Drafts Queue ({zapDrafts.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('FEEDS')}
          className={`px-4 py-2.5 border-b-2 transition-all cursor-pointer whitespace-nowrap flex items-center space-x-2 ${
            activeTab === 'FEEDS'
              ? 'border-amber-400 text-amber-400'
              : 'border-transparent text-neutral-400 hover:text-white'
          }`}
        >
          <FileCode className="w-3.5 h-3.5" />
          <span>Syndication Feeds (XML / JSON / CSV)</span>
        </button>

        <button
          onClick={() => setActiveTab('AUDIT_HISTORY')}
          className={`px-4 py-2.5 border-b-2 transition-all cursor-pointer whitespace-nowrap flex items-center space-x-2 ${
            activeTab === 'AUDIT_HISTORY'
              ? 'border-amber-400 text-amber-400'
              : 'border-transparent text-neutral-400 hover:text-white'
          }`}
        >
          <Clock className="w-3.5 h-3.5" />
          <span>Distribution Audit History ({distributionHistory.length})</span>
        </button>
      </div>

      {/* TAB 1: PLATFORMS & CONNECTORS MANAGER */}
      {activeTab === 'PLATFORMS' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between text-xs text-neutral-400">
            <span>
              Configured property portal connectors. Integrations are never faked: unconfigured channels are clearly flagged as Awaiting Credentials.
            </span>
            <button
              onClick={fetchDistributionData}
              className="flex items-center space-x-1 text-neutral-300 hover:text-white cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh Status</span>
            </button>
          </div>

          {/* Test connection alert banner if triggered */}
          {testResult && (
            <div
              className={`p-4 rounded-xl border text-xs flex items-center justify-between ${
                testResult.success
                  ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-200'
                  : 'bg-red-950/60 border-red-500/40 text-red-200'
              }`}
            >
              <div className="flex items-center space-x-2">
                {testResult.success ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-red-400 flex-shrink-0" />
                )}
                <span>
                  <strong className="capitalize">{testResult.id}:</strong> {testResult.message}
                </span>
              </div>
              <button onClick={() => setTestResult(null)} className="text-neutral-400 hover:text-white">✕</button>
            </div>
          )}

          {/* Platforms Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {platforms.map((platform) => {
              const isConnected = platform.status === 'CONNECTED';
              return (
                <div
                  key={platform.id}
                  className={`bg-neutral-900 border rounded-2xl p-5 space-y-4 shadow-sm flex flex-col justify-between transition-all ${
                    isConnected ? 'border-neutral-700/80' : 'border-neutral-800'
                  }`}
                >
                  <div className="space-y-3">
                    {/* Header */}
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <div className="flex items-center space-x-2">
                          <h3 className="font-bold text-white text-base">{platform.name}</h3>
                          {isConnected ? (
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                              ✓ CONNECTED
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                              AWAITING INTEGRATION
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-neutral-400 line-clamp-1">{platform.tagline}</p>
                      </div>

                      <div className="text-right">
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-neutral-800 text-neutral-300 border border-neutral-700">
                          {platform.authType}
                        </span>
                      </div>
                    </div>

                    {/* Metadata pill box */}
                    <div className="bg-neutral-950/70 border border-neutral-800/80 rounded-xl p-3 space-y-2 text-xs">
                      <div className="flex justify-between items-center text-[11px]">
                        <span className="text-neutral-400">Connection State:</span>
                        <span className={`font-semibold ${isConnected ? 'text-emerald-400' : 'text-amber-400'}`}>
                          {platform.connectionState}
                        </span>
                      </div>

                      <div className="flex justify-between items-center text-[11px]">
                        <span className="text-neutral-400">Published Listings:</span>
                        <span className="font-bold text-white">
                          {platform.propertiesCount} Properties
                        </span>
                      </div>

                      <div className="flex justify-between items-center text-[11px]">
                        <span className="text-neutral-400">Endpoint / Feed:</span>
                        <span className="font-mono text-neutral-300 truncate max-w-[220px]">
                          {platform.endpointUrl || platform.feedUrl || 'Not configured'}
                        </span>
                      </div>

                      {platform.lastConnectionTestAt && (
                        <div className="flex justify-between items-center text-[10px] text-neutral-500 pt-1 border-t border-neutral-800">
                          <span>Last Health Check:</span>
                          <span>{new Date(platform.lastConnectionTestAt).toLocaleTimeString()} ({platform.lastConnectionTestResult})</span>
                        </div>
                      )}
                    </div>

                    {/* Capabilities Checklist */}
                    <div className="space-y-1.5 pt-1">
                      <span className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider block">
                        Supported Capabilities:
                      </span>
                      <div className="grid grid-cols-2 gap-1 text-[11px]">
                        <span className={platform.capabilities.supportsCreate ? 'text-neutral-200' : 'text-neutral-600 line-through'}>
                          • Listing Creation
                        </span>
                        <span className={platform.capabilities.supportsUpdate ? 'text-neutral-200' : 'text-neutral-600 line-through'}>
                          • Sync Updates
                        </span>
                        <span className={platform.capabilities.supportsPhotos ? 'text-neutral-200' : 'text-neutral-600 line-through'}>
                          • Photos (Max {platform.capabilities.maxPhotos || 'Unlimited'})
                        </span>
                        <span className={platform.capabilities.supportsVideos ? 'text-neutral-200' : 'text-neutral-600 line-through'}>
                          • Virtual Tour Video
                        </span>
                        <span className={platform.capabilities.supportsUnpublish ? 'text-neutral-200' : 'text-neutral-600 line-through'}>
                          • Unpublish / Withdraw
                        </span>
                        <span className={platform.capabilities.supportsFeeds ? 'text-neutral-200' : 'text-neutral-600 line-through'}>
                          • Syndication Feed
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Actions Bar */}
                  <div className="pt-3 border-t border-neutral-800/80 flex items-center justify-between gap-2 flex-wrap">
                    <button
                      onClick={() => setRequirementsModalPlatform(platform)}
                      className="text-xs text-amber-400 hover:text-amber-300 font-semibold flex items-center space-x-1 cursor-pointer"
                    >
                      <Info className="w-3.5 h-3.5" />
                      <span>Requirements & Specs</span>
                    </button>

                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleTestConnection(platform.id)}
                        disabled={testingPlatformId === platform.id}
                        className="p-2 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-xs font-semibold flex items-center space-x-1 transition-colors cursor-pointer disabled:opacity-50"
                        title="Test connector communication"
                      >
                        <RefreshCw className={`w-3.5 h-3.5 ${testingPlatformId === platform.id ? 'animate-spin' : ''}`} />
                        <span>Test</span>
                      </button>

                      <button
                        onClick={() => {
                          setConfigureModalPlatform(platform);
                          setConfigForm({
                            accountRef: platform.accountRef || '',
                            apiKey: '',
                            endpointUrl: platform.endpointUrl || '',
                            status: platform.status
                          });
                        }}
                        className="px-3 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-semibold flex items-center space-x-1 transition-colors cursor-pointer"
                      >
                        <Settings className="w-3.5 h-3.5" />
                        <span>Configure</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Future Connector Plugin Card */}
          <div className="bg-neutral-900/60 border border-dashed border-neutral-700 rounded-2xl p-6 text-center space-y-3">
            <div className="w-10 h-10 rounded-full bg-neutral-800 flex items-center justify-center mx-auto text-amber-400">
              <Sparkles className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-white text-sm">Future-Ready Connector Architecture</h4>
            <p className="text-xs text-neutral-400 max-w-xl mx-auto">
              Pelser Real Estate is built once. Adding future portals (Private Property, Gumtree, Facebook Marketplace, International Portals) requires only implementing the <code className="text-amber-400 font-mono">PropertyPortalConnector</code> adapter. The core property database, agents, media pipeline, and public portals remain 100% untouched.
            </p>
          </div>
        </div>
      )}

      {/* TAB 2: PROPERTY DISTRIBUTION MATRIX */}
      {activeTab === 'MATRIX' && (
        <div className="space-y-4">
          {/* Controls Bar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search master property reference, title, suburb..."
                className="w-full bg-neutral-900 border border-neutral-800 rounded-lg pl-9 pr-3 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-400"
              />
            </div>

            <div className="flex items-center space-x-2 flex-wrap gap-y-2">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-neutral-900 border border-neutral-800 rounded-lg px-3 py-2 text-xs text-neutral-200 focus:outline-none focus:border-amber-400"
              >
                <option value="ALL">All Properties ({properties.length})</option>
                <option value="ZAP_PUBLISHED">Published on ZAP Hub</option>
                <option value="UNPUBLISHED">Unpublished to Portals</option>
              </select>

              <button
                onClick={() => {
                  setSelectedPropertyIds(selectedPropertyIds.length === properties.length ? [] : properties.map(p => p.id));
                }}
                className="px-3 py-2 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-semibold cursor-pointer"
              >
                {selectedPropertyIds.length === properties.length ? 'Deselect All' : `Select All (${properties.length})`}
              </button>

              <button
                disabled={selectedPropertyIds.length === 0}
                onClick={() => {
                  setDistributionBatchResult(null);
                  setDistributionModalOpen(true);
                }}
                className="flex items-center space-x-1.5 bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-neutral-950 text-xs font-bold px-4 py-2 rounded-lg cursor-pointer transition-all"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Distribute Selected ({selectedPropertyIds.length})</span>
              </button>
            </div>
          </div>

          {/* Matrix Table */}
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-neutral-800 text-left text-xs">
                <thead className="bg-neutral-950/70 text-neutral-400 font-semibold uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="px-3 py-3 w-8">
                      <input
                        type="checkbox"
                        checked={selectedPropertyIds.length > 0 && selectedPropertyIds.length === properties.length}
                        onChange={() => {
                          setSelectedPropertyIds(selectedPropertyIds.length === properties.length ? [] : properties.map(p => p.id));
                        }}
                        className="rounded border-neutral-700 text-amber-500 focus:ring-0"
                      />
                    </th>
                    <th className="px-3 py-3">Master Reference</th>
                    <th className="px-3 py-3">Listing Details</th>
                    <th className="px-3 py-3">ZAP Hub</th>
                    <th className="px-3 py-3">Property24</th>
                    <th className="px-3 py-3">MyRoof</th>
                    <th className="px-3 py-3">Syndication Feed</th>
                    <th className="px-3 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-800/60">
                  {filteredProperties.map((prop) => {
                    const isSelected = selectedPropertyIds.includes(prop.id);
                    const zapRec = distributionRecords.find(r => r.masterPropertyId === prop.id && r.portalId === 'zap_hub');
                    const p24Rec = distributionRecords.find(r => r.masterPropertyId === prop.id && r.portalId === 'property24');
                    const mrRec = distributionRecords.find(r => r.masterPropertyId === prop.id && r.portalId === 'myroof');

                    return (
                      <tr key={prop.id} className="hover:bg-neutral-800/40 transition-colors">
                        <td className="px-3 py-3">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => {
                              setSelectedPropertyIds(prev => 
                                isSelected ? prev.filter(id => id !== prop.id) : [...prev, prop.id]
                              );
                            }}
                            className="rounded border-neutral-700 text-amber-500 focus:ring-0"
                          />
                        </td>

                        <td className="px-3 py-3 whitespace-nowrap">
                          <span className="font-mono font-bold text-amber-400 bg-neutral-800 px-2 py-0.5 rounded border border-neutral-700">
                            {prop.masterReference}
                          </span>
                          <div className="text-[10px] text-neutral-400 mt-1 font-mono">
                            Pelser: {prop.pelserRef || prop.sourceId}
                          </div>
                        </td>

                        <td className="px-3 py-3 max-w-xs">
                          <div className="font-bold text-white truncate">{prop.title}</div>
                          <div className="text-[11px] text-neutral-400 flex items-center space-x-1.5 mt-0.5">
                            <span className="font-black text-amber-400">{prop.formattedPrice}</span>
                            <span>•</span>
                            <span>{prop.suburb}, {prop.city}</span>
                          </div>
                        </td>

                        {/* ZAP Hub Status */}
                        <td className="px-3 py-3 whitespace-nowrap">
                          {zapRec && zapRec.status === 'PUBLISHED' ? (
                            <span className="inline-flex items-center space-x-1 text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20 text-[10px] font-bold">
                              <CheckCircle2 className="w-3 h-3" />
                              <span>{zapRec.destinationPropertyId || 'PUBLISHED'}</span>
                            </span>
                          ) : (
                            <span className="text-neutral-400 text-[11px]">Ready to Clone</span>
                          )}
                        </td>

                        {/* Property24 Status */}
                        <td className="px-3 py-3 whitespace-nowrap">
                          {p24Rec && p24Rec.status === 'PUBLISHED' ? (
                            <span className="inline-flex items-center space-x-1 text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20 text-[10px] font-bold">
                              <CheckCircle2 className="w-3 h-3" />
                              <span>{p24Rec.destinationPropertyId}</span>
                            </span>
                          ) : (
                            <span className="text-amber-400/90 text-[10px] font-medium bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                              Awaiting Credentials
                            </span>
                          )}
                        </td>

                        {/* MyRoof Status */}
                        <td className="px-3 py-3 whitespace-nowrap">
                          {mrRec && mrRec.status === 'PUBLISHED' ? (
                            <span className="inline-flex items-center space-x-1 text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20 text-[10px] font-bold">
                              <CheckCircle2 className="w-3 h-3" />
                              <span>{mrRec.destinationPropertyId}</span>
                            </span>
                          ) : (
                            <span className="text-amber-400/90 text-[10px] font-medium bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                              Awaiting Credentials
                            </span>
                          )}
                        </td>

                        {/* Syndication Feed Status */}
                        <td className="px-3 py-3 whitespace-nowrap">
                          <span className="text-blue-400 text-[10px] font-bold bg-blue-500/10 px-2 py-0.5 rounded border border-blue-500/20">
                            ✓ In Live Feed
                          </span>
                        </td>

                        {/* Actions */}
                        <td className="px-3 py-3 whitespace-nowrap text-right space-x-2">
                          <button
                            onClick={() => {
                              setSelectedPropertyIds([prop.id]);
                              setDistributionBatchResult(null);
                              setDistributionModalOpen(true);
                            }}
                            className="text-xs text-amber-400 hover:text-amber-300 font-semibold bg-neutral-800 hover:bg-neutral-700 px-2.5 py-1 rounded cursor-pointer transition-colors"
                          >
                            Distribute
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
      )}

      {/* TAB 3: ZAP HUB DRAFTS QUEUE (PRESERVED) */}
      {activeTab === 'ZAP_DRAFTS' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-neutral-800">
            <div>
              <div className="flex items-center space-x-2">
                <span className="px-2 py-0.5 rounded bg-emerald-400/20 text-emerald-300 text-xs font-bold border border-emerald-400/30">
                  CONNECTED DESTINATION
                </span>
                <span className="text-xs text-neutral-400">• agent.zaphub.co.za/draft-properties</span>
              </div>
              <h3 className="text-lg font-bold text-white mt-1">ZAP Hub Draft Listings ({zapDrafts.length})</h3>
            </div>

            <div className="flex items-center space-x-2">
              <a
                href="https://agent.zaphub.co.za/draft-properties"
                target="_blank"
                rel="noreferrer"
                className="flex items-center space-x-1.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-semibold px-3 py-1.5 rounded-lg border border-neutral-700"
              >
                <span>Open ZAP Portal</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>

              <button
                onClick={onOpenCloningWizard}
                className="bg-amber-500 hover:bg-amber-400 text-neutral-950 text-xs font-bold px-3 py-1.5 rounded-lg cursor-pointer"
              >
                Clone New Drafts
              </button>
            </div>
          </div>

          {zapDrafts.length === 0 ? (
            <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-12 text-center space-y-3">
              <Layers className="w-10 h-10 text-neutral-600 mx-auto" />
              <h4 className="text-sm font-bold text-white">No ZAP Drafts Created Yet</h4>
              <p className="text-xs text-neutral-400 max-w-sm mx-auto">
                Use the multi-portal distribution button or cloning wizard to send your verified Pelser listings to ZAP Hub.
              </p>
            </div>
          ) : (
            <div className="bg-neutral-900 border border-neutral-800 rounded-xl overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-neutral-800 text-left text-xs">
                  <thead className="bg-neutral-950/70 text-neutral-400 font-semibold uppercase tracking-wider text-[10px]">
                    <tr>
                      <th className="px-4 py-3">ZAP Reference</th>
                      <th className="px-4 py-3">Pelser Master Reference</th>
                      <th className="px-4 py-3">Property Title</th>
                      <th className="px-4 py-3">Price</th>
                      <th className="px-4 py-3">Practitioner</th>
                      <th className="px-4 py-3">Media Attached</th>
                      <th className="px-4 py-3">Sync Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-800/60">
                    {zapDrafts.map((draft) => (
                      <tr key={draft.id} className="hover:bg-neutral-800/40">
                        <td className="px-4 py-3 whitespace-nowrap font-mono font-bold text-amber-400">
                          {draft.draftReference}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap font-mono text-neutral-300">
                          {draft.masterPropertyId}
                        </td>
                        <td className="px-4 py-3 max-w-xs font-medium text-white truncate">
                          {draft.title}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap font-bold text-emerald-400">
                          {draft.formattedPrice}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-neutral-300">
                          {draft.practitionerName}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-neutral-400">
                          {draft.syncedPhotosCount} Photos • {draft.syncedVideosCount} Videos
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                            {draft.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: SYNDICATION FEEDS */}
      {activeTab === 'FEEDS' && (
        <div className="space-y-6">
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 space-y-3">
            <h3 className="text-base font-bold text-white flex items-center space-x-2">
              <FileCode className="w-5 h-5 text-amber-400" />
              <span>Automated Real-Time Syndication Feeds</span>
            </h3>
            <p className="text-xs text-neutral-400 max-w-3xl">
              Any property portal or search aggregator with feed ingestion capabilities can syndicate Pelser Real Estate listings automatically using these real-time endpoints. When master listings are updated or media is verified, feeds update immediately.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Feed 1: Property24 XML */}
            <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 space-y-4 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-400/20 text-amber-300 border border-amber-400/30">
                    XML SPEC 2.0
                  </span>
                  <span className="text-[10px] text-neutral-500">Live Endpoint</span>
                </div>
                <h4 className="font-bold text-white text-base">Property24 XML Feed</h4>
                <p className="text-xs text-neutral-400">
                  Formatted strictly according to Property24 XML Feed Specification 2.0. Contains full property specifications, room counts, and high-resolution photo URLs.
                </p>
                <div className="p-2 bg-neutral-950 rounded-lg border border-neutral-800 font-mono text-[10px] text-neutral-300 truncate">
                  /api/distribution/feeds/property24.xml
                </div>
              </div>

              <div className="pt-3 border-t border-neutral-800 flex items-center justify-between gap-2">
                <button
                  onClick={() => handleCopyFeedUrl('/api/distribution/feeds/property24.xml', 'P24')}
                  className="flex-1 py-1.5 px-2 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-semibold flex items-center justify-center space-x-1 cursor-pointer"
                >
                  {copiedFeed === 'P24' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedFeed === 'P24' ? 'Copied' : 'Copy URL'}</span>
                </button>

                <a
                  href="/api/distribution/feeds/property24.xml"
                  target="_blank"
                  rel="noreferrer"
                  className="py-1.5 px-3 rounded-lg bg-amber-500 hover:bg-amber-400 text-neutral-950 text-xs font-bold flex items-center space-x-1"
                >
                  <span>Open Feed</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            {/* Feed 2: Universal JSON */}
            <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 space-y-4 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-400/20 text-blue-300 border border-blue-400/30">
                    JSON REST
                  </span>
                  <span className="text-[10px] text-neutral-500">Universal Aggregators</span>
                </div>
                <h4 className="font-bold text-white text-base">Universal JSON Feed</h4>
                <p className="text-xs text-neutral-400">
                  Standard JSON payload for REST API consumers, modern property platforms, social distribution bots, and custom agency feeds.
                </p>
                <div className="p-2 bg-neutral-950 rounded-lg border border-neutral-800 font-mono text-[10px] text-neutral-300 truncate">
                  /api/distribution/feeds/syndication.json
                </div>
              </div>

              <div className="pt-3 border-t border-neutral-800 flex items-center justify-between gap-2">
                <button
                  onClick={() => handleCopyFeedUrl('/api/distribution/feeds/syndication.json', 'JSON')}
                  className="flex-1 py-1.5 px-2 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-semibold flex items-center justify-center space-x-1 cursor-pointer"
                >
                  {copiedFeed === 'JSON' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedFeed === 'JSON' ? 'Copied' : 'Copy URL'}</span>
                </button>

                <a
                  href="/api/distribution/feeds/syndication.json"
                  target="_blank"
                  rel="noreferrer"
                  className="py-1.5 px-3 rounded-lg bg-blue-500 hover:bg-blue-400 text-neutral-950 text-xs font-bold flex items-center space-x-1"
                >
                  <span>Open Feed</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            {/* Feed 3: CSV Spreadsheet */}
            <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 space-y-4 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-400/20 text-emerald-300 border border-emerald-400/30">
                    CSV EXPORT
                  </span>
                  <span className="text-[10px] text-neutral-500">Excel / Portals</span>
                </div>
                <h4 className="font-bold text-white text-base">Property CSV Export</h4>
                <p className="text-xs text-neutral-400">
                  Flat spreadsheet format for bulk ingestion into listing management portals, CRM systems, and internal reporting tools.
                </p>
                <div className="p-2 bg-neutral-950 rounded-lg border border-neutral-800 font-mono text-[10px] text-neutral-300 truncate">
                  /api/distribution/feeds/properties.csv
                </div>
              </div>

              <div className="pt-3 border-t border-neutral-800 flex items-center justify-between gap-2">
                <a
                  href="/api/distribution/feeds/properties.csv"
                  className="w-full py-1.5 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center justify-center space-x-1"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Full CSV</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: DISTRIBUTION AUDIT HISTORY */}
      {activeTab === 'AUDIT_HISTORY' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-neutral-400">
            <span>Chronological audit log of all distribution, publication, and synchronization events across all platforms.</span>
          </div>

          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-neutral-800 text-left text-xs">
                <thead className="bg-neutral-950/70 text-neutral-400 font-semibold uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="px-4 py-3">Timestamp</th>
                    <th className="px-4 py-3">Property</th>
                    <th className="px-4 py-3">Destination Platform</th>
                    <th className="px-4 py-3">Action</th>
                    <th className="px-4 py-3">Result</th>
                    <th className="px-4 py-3">Operator</th>
                    <th className="px-4 py-3">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-800/60">
                  {distributionHistory.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-8 text-center text-neutral-500">
                        No distribution actions recorded yet.
                      </td>
                    </tr>
                  ) : (
                    distributionHistory.map((item) => (
                      <tr key={item.id} className="hover:bg-neutral-800/40">
                        <td className="px-4 py-3 whitespace-nowrap text-neutral-400 font-mono text-[11px]">
                          {new Date(item.timestamp).toLocaleString()}
                        </td>
                        <td className="px-4 py-3 font-medium text-white max-w-xs truncate">
                          {item.propertyTitle || item.propertyId}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap font-bold text-amber-400">
                          {item.portalName}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span className="font-mono text-[10px] bg-neutral-800 px-1.5 py-0.5 rounded text-neutral-300">
                            {item.action}
                          </span>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              item.result === 'SUCCESS'
                                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                : item.result === 'BLOCKED'
                                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                                : 'bg-red-500/20 text-red-300 border border-red-500/30'
                            }`}
                          >
                            {item.result}
                          </span>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-neutral-300">
                          {item.user}
                        </td>
                        <td className="px-4 py-3 max-w-sm text-neutral-400 truncate">
                          {item.message}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 1: PLATFORM REQUIREMENTS & TECHNICAL SPECS */}
      {requirementsModalPlatform && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-neutral-900 border border-neutral-700 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl">
            <div className="px-6 py-4 border-b border-neutral-800 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider">
                  CONNECTOR TECHNICAL SPECIFICATION
                </span>
                <h3 className="text-lg font-bold text-white mt-0.5">{requirementsModalPlatform.name}</h3>
              </div>
              <button
                onClick={() => setRequirementsModalPlatform(null)}
                className="p-1 rounded text-neutral-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-5 text-xs">
              {/* Status Badge */}
              <div className="p-3 bg-neutral-950 rounded-xl border border-neutral-800 flex items-center justify-between">
                <div>
                  <span className="text-neutral-400">Current Integration Status:</span>
                  <div className="font-bold text-white mt-0.5">{requirementsModalPlatform.status}</div>
                </div>
                <div className="text-right">
                  <span className="text-neutral-400">Auth Method:</span>
                  <div className="font-mono text-amber-400 mt-0.5">{requirementsModalPlatform.authType}</div>
                </div>
              </div>

              {/* Prerequisites */}
              <div className="space-y-2">
                <h4 className="font-bold text-white uppercase text-[11px] tracking-wider">
                  Required Integration Prerequisites:
                </h4>
                <ul className="space-y-1 bg-neutral-950/60 p-3 rounded-xl border border-neutral-800 text-neutral-300">
                  {requirementsModalPlatform.requirements.prerequisites.map((p, i) => (
                    <li key={i} className="flex items-start space-x-2">
                      <span className="text-amber-400">•</span>
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Required Property Fields */}
              <div className="space-y-2">
                <h4 className="font-bold text-white uppercase text-[11px] tracking-wider">
                  Required Listing Schema Fields:
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {requirementsModalPlatform.requirements.requiredFields.map((f, i) => (
                    <span key={i} className="px-2 py-1 rounded bg-neutral-800 text-neutral-200 text-[11px] border border-neutral-700">
                      {f}
                    </span>
                  ))}
                </div>
              </div>

              {/* Supported Media Rules */}
              <div className="space-y-2">
                <h4 className="font-bold text-white uppercase text-[11px] tracking-wider">
                  Media & Visual Asset Constraints:
                </h4>
                <ul className="space-y-1 bg-neutral-950/60 p-3 rounded-xl border border-neutral-800 text-neutral-300">
                  {requirementsModalPlatform.requirements.supportedMedia.map((m, i) => (
                    <li key={i} className="flex items-start space-x-2">
                      <span className="text-emerald-400">✓</span>
                      <span>{m}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Approval Process Notes */}
              <div className="space-y-2">
                <h4 className="font-bold text-white uppercase text-[11px] tracking-wider">
                  Account Activation Notes:
                </h4>
                <p className="bg-neutral-950/60 p-3 rounded-xl border border-neutral-800 text-neutral-300 leading-relaxed">
                  {requirementsModalPlatform.requirements.approvalProcessNotes}
                </p>
              </div>
            </div>

            <div className="px-6 py-3 border-t border-neutral-800 flex justify-end">
              <button
                onClick={() => setRequirementsModalPlatform(null)}
                className="px-4 py-2 bg-neutral-800 hover:bg-neutral-700 text-white font-semibold rounded-lg text-xs cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: PLATFORM CONFIGURATION & CREDENTIALS */}
      {configureModalPlatform && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-neutral-900 border border-neutral-700 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl">
            <div className="px-6 py-4 border-b border-neutral-800 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider">
                  PORTAL CONNECTOR CREDENTIALS
                </span>
                <h3 className="text-lg font-bold text-white mt-0.5">Configure {configureModalPlatform.name}</h3>
              </div>
              <button onClick={() => setConfigureModalPlatform(null)} className="p-1 rounded text-neutral-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveConfiguration} className="p-6 space-y-4 text-xs">
              <div className="space-y-1">
                <label className="text-neutral-300 font-semibold block">Agency Account / Office Reference:</label>
                <input
                  type="text"
                  value={configForm.accountRef}
                  onChange={(e) => setConfigForm({ ...configForm, accountRef: e.target.value })}
                  placeholder="e.g. PELSER-P24-OFFICE-01"
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2 text-white text-xs focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="space-y-1">
                <label className="text-neutral-300 font-semibold block">
                  Listing Management API Key / Partner Token:
                </label>
                <input
                  type="password"
                  value={configForm.apiKey}
                  onChange={(e) => setConfigForm({ ...configForm, apiKey: e.target.value })}
                  placeholder={configureModalPlatform.credentialsMasked?.apiKeySet ? '•••••••••••••••• (Configured)' : 'Enter official portal API secret token'}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2 text-white text-xs focus:outline-none focus:border-amber-400"
                />
                <span className="text-[10px] text-neutral-500 block">
                  Secrets are stored in secure backend database and never exposed in client bundles.
                </span>
              </div>

              <div className="space-y-1">
                <label className="text-neutral-300 font-semibold block">API Endpoint URL:</label>
                <input
                  type="text"
                  value={configForm.endpointUrl}
                  onChange={(e) => setConfigForm({ ...configForm, endpointUrl: e.target.value })}
                  placeholder="https://api.portal.com/listings"
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2 text-white text-xs focus:outline-none focus:border-amber-400 font-mono"
                />
              </div>

              <div className="p-3 bg-neutral-950 rounded-xl border border-neutral-800 space-y-1">
                <div className="font-bold text-white">Truthful Integration Policy</div>
                <p className="text-[11px] text-neutral-400 leading-relaxed">
                  Pelser Real Estate strictly enforces non-faked integrations. If credentials have not been provided by the portal partner, status remains "Awaiting Integration Setup" and automated syndication feeds will be utilized.
                </p>
              </div>

              <div className="pt-3 border-t border-neutral-800 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setConfigureModalPlatform(null)}
                  className="px-4 py-2 bg-neutral-800 hover:bg-neutral-700 text-white font-semibold rounded-lg text-xs cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingConfig}
                  className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold rounded-lg text-xs cursor-pointer disabled:opacity-50"
                >
                  {savingConfig ? 'Saving...' : 'Save Configuration'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: UNIVERSAL MULTI-PORTAL DISTRIBUTION ACTION */}
      {distributionModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-neutral-900 border border-neutral-700 rounded-2xl w-full max-w-xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
            <div className="px-6 py-4 border-b border-neutral-800 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider">
                  MULTI-CHANNEL PROPERTY CLONING
                </span>
                <h3 className="text-lg font-bold text-white mt-0.5">Distribute Property Listings</h3>
              </div>
              <button onClick={() => setDistributionModalOpen(false)} className="p-1 rounded text-neutral-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-5 text-xs flex-1">
              <div className="space-y-1">
                <span className="font-bold text-white text-xs">Selected Listings:</span>
                <div className="p-3 bg-neutral-950 rounded-xl border border-neutral-800 text-neutral-300">
                  {selectedPropertyIds.length === 0 ? (
                    <span className="text-amber-400 font-semibold">
                      All Master Properties ({properties.length} Listings)
                    </span>
                  ) : (
                    <span>
                      {selectedPropertyIds.length} Property Listing{selectedPropertyIds.length > 1 ? 's' : ''} Selected
                    </span>
                  )}
                </div>
              </div>

              {/* Target Platforms Checklist */}
              <div className="space-y-2">
                <span className="font-bold text-white text-xs block">Choose Destination Channels:</span>
                <div className="space-y-2">
                  {platforms.map((plat) => {
                    const isSelected = selectedPortals.includes(plat.id);
                    const isConnected = plat.status === 'CONNECTED';

                    return (
                      <label
                        key={plat.id}
                        className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                          isSelected
                            ? 'bg-neutral-800/80 border-amber-400/80'
                            : 'bg-neutral-950/60 border-neutral-800 hover:border-neutral-700'
                        }`}
                      >
                        <div className="flex items-center space-x-3">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => {
                              setSelectedPortals(prev =>
                                isSelected ? prev.filter(id => id !== plat.id) : [...prev, plat.id]
                              );
                            }}
                            className="rounded border-neutral-700 text-amber-500 focus:ring-0"
                          />
                          <div>
                            <span className="font-bold text-white block">{plat.name}</span>
                            <span className="text-[11px] text-neutral-400">{plat.tagline}</span>
                          </div>
                        </div>

                        <div>
                          {isConnected ? (
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                              ✓ Ready
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                              Awaiting Setup
                            </span>
                          )}
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Batch result banner if done */}
              {distributionBatchResult && (
                <div className="p-4 bg-neutral-950 rounded-xl border border-neutral-800 space-y-2">
                  <div className="font-bold text-white flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>Distribution Operation Complete</span>
                  </div>
                  <div className="text-[11px] text-neutral-300 space-y-1">
                    {Object.entries(distributionBatchResult.resultsByPortal || {}).map(([pId, res]: any) => (
                      <div key={pId} className="flex justify-between">
                        <span className="font-mono text-amber-400 uppercase">{pId}:</span>
                        <span>{res.succeeded} published, {res.failedOrPending} pending setup / blocked</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="px-6 py-4 border-t border-neutral-800 flex justify-between items-center bg-neutral-950">
              <span className="text-[11px] text-neutral-400">
                {selectedPortals.length} destination channel{selectedPortals.length > 1 ? 's' : ''} targeted
              </span>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setDistributionModalOpen(false)}
                  className="px-4 py-2 bg-neutral-800 hover:bg-neutral-700 text-white font-semibold rounded-lg text-xs cursor-pointer"
                >
                  Close
                </button>
                <button
                  onClick={handleExecuteDistribution}
                  disabled={distributingInProgress || selectedPortals.length === 0}
                  className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold rounded-lg text-xs cursor-pointer disabled:opacity-50 flex items-center space-x-1.5"
                >
                  {distributingInProgress ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                  <span>{distributingInProgress ? 'Distributing...' : 'Execute Distribution'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
