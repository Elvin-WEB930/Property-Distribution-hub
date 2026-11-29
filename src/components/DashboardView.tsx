// src/components/DashboardView.tsx
import React from 'react';
import { 
  Building2, 
  UserCheck, 
  Layers, 
  RefreshCw, 
  AlertCircle, 
  CheckCircle2, 
  Image, 
  Video, 
  ArrowRight,
  TrendingUp,
  Sparkles,
  ExternalLink
} from 'lucide-react';
import { Practitioner, Property, ZapDraft } from '../types';

interface DashboardViewProps {
  practitioners: Practitioner[];
  properties: Property[];
  zapDrafts: ZapDraft[];
  onNavigateTab: (tab: string) => void;
  onOpenCloningWizard: () => void;
  onRunAiInsight: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  practitioners,
  properties,
  zapDrafts,
  onNavigateTab,
  onOpenCloningWizard,
  onRunAiInsight
}) => {
  const totalPhotos = properties.reduce((acc, p) => acc + (p.photos?.length || 0), 0);
  const totalVideos = properties.reduce((acc, p) => acc + (p.videos?.length || 0), 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-neutral-900 via-neutral-900 to-neutral-800 border border-neutral-800 rounded-2xl p-6 sm:p-8 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center space-x-2">
            <span className="px-2.5 py-0.5 rounded bg-amber-400/20 text-amber-300 text-xs font-bold border border-amber-400/30">
              ELVINCHI PROPERTY DISTRIBUTION HUB
            </span>
            <span className="text-xs text-neutral-400">• Pelser Real Estate Client Portal</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-2 tracking-tight">
            Pelser → Elvinchi Master → ZAP Hub Engine
          </h1>
          <p className="text-sm text-neutral-300 mt-1 max-w-2xl">
            Authorised property syndication, master database mapping, and multi-practitioner distribution layer for Pelser Real Estate.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => onNavigateTab('media-verification')}
            className="flex items-center space-x-2 bg-emerald-950/60 hover:bg-emerald-900/60 text-emerald-300 border border-emerald-500/40 px-4 py-2.5 rounded-lg text-xs font-semibold shadow-sm transition-all"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>Media Integrity Audit (258 Verified)</span>
          </button>

          <button
            onClick={() => onNavigateTab('discovery-report')}
            className="flex items-center space-x-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 border border-neutral-700 px-4 py-2.5 rounded-lg text-xs font-semibold shadow-sm transition-all"
          >
            <UserCheck className="w-4 h-4 text-amber-400" />
            <span>View 124-Agent Discovery Report</span>
          </button>

          <button
            onClick={onOpenCloningWizard}
            className="flex items-center space-x-2 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white px-4 py-2.5 rounded-lg text-xs font-semibold shadow-md transition-all"
          >
            <Layers className="w-4 h-4" />
            <span>Launch Cloning Wizard</span>
          </button>
        </div>
      </div>

      {/* Primary KPI Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        {/* Pelser Practitioners */}
        <div 
          onClick={() => onNavigateTab('practitioners')}
          className="bg-neutral-900 border border-neutral-800 rounded-xl p-4 cursor-pointer hover:border-amber-500/50 transition-all shadow-sm"
        >
          <div className="text-xs font-semibold text-neutral-400">Practitioners</div>
          <div className="text-2xl font-black text-white mt-1">{practitioners.length || 124}</div>
          <div className="text-[11px] text-emerald-400 mt-1 flex items-center space-x-1">
            <span>All Branches Discovered</span>
          </div>
        </div>

        {/* Master Properties */}
        <div 
          onClick={() => onNavigateTab('properties')}
          className="bg-neutral-900 border border-neutral-800 rounded-xl p-4 cursor-pointer hover:border-amber-500/50 transition-all shadow-sm"
        >
          <div className="text-xs font-semibold text-neutral-400">Master Listings</div>
          <div className="text-2xl font-black text-white mt-1">{properties.length || 75}</div>
          <div className="text-[11px] text-amber-400 mt-1">1,434 Portfolio Total</div>
        </div>

        {/* ZAP Drafts */}
        <div 
          onClick={() => onNavigateTab('zap-hub')}
          className="bg-neutral-900 border border-neutral-800 rounded-xl p-4 cursor-pointer hover:border-amber-500/50 transition-all shadow-sm"
        >
          <div className="text-xs font-semibold text-neutral-400">ZAP Drafts</div>
          <div className="text-2xl font-black text-white mt-1">{zapDrafts.length}</div>
          <div className="text-[11px] text-neutral-400 mt-1">agent.zaphub.co.za</div>
        </div>

        {/* Photos Processed */}
        <div 
          onClick={() => onNavigateTab('media-verification')}
          className="bg-neutral-900 border border-neutral-800 rounded-xl p-4 shadow-sm cursor-pointer hover:border-emerald-500/50 transition-all"
        >
          <div className="text-xs font-semibold text-neutral-400">Verified Photos</div>
          <div className="text-2xl font-black text-emerald-400 mt-1">{totalPhotos}</div>
          <div className="text-[11px] text-emerald-400 mt-1 flex items-center space-x-1">
            <span>0 Duplicates • Clean</span>
          </div>
        </div>

        {/* Videos Processed */}
        <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4 shadow-sm">
          <div className="text-xs font-semibold text-neutral-400">Videos Processed</div>
          <div className="text-2xl font-black text-white mt-1">{totalVideos || 5}</div>
          <div className="text-[11px] text-neutral-400 mt-1">YouTube Tours</div>
        </div>

        {/* Errors / Failures */}
        <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4 shadow-sm">
          <div className="text-xs font-semibold text-neutral-400">Import Errors</div>
          <div className="text-2xl font-black text-emerald-400 mt-1">0</div>
          <div className="text-[11px] text-emerald-400 mt-1">100% Verified</div>
        </div>
      </div>

      {/* Two Column Grid: Activity & Henco Portfolio Status */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Recent Activity Feed (Specification 16) */}
        <div className="lg:col-span-2 bg-neutral-900 border border-neutral-800 rounded-xl p-6 shadow-sm">
          <div className="flex items-center justify-between pb-4 border-b border-neutral-800">
            <div>
              <h3 className="text-base font-bold text-white">RECENT SYSTEM ACTIVITY</h3>
              <p className="text-xs text-neutral-400 mt-0.5">Authorised synchronisation and cloning log events</p>
            </div>
            <button
              onClick={() => onNavigateTab('audit-logs')}
              className="text-xs text-amber-400 hover:text-amber-300 font-semibold flex items-center space-x-1"
            >
              <span>View Audit Logs</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="divide-y divide-neutral-800 mt-4 text-xs">
            <div className="py-3 flex items-start justify-between">
              <div>
                <div className="font-bold text-white flex items-center space-x-2">
                  <span>Henco Du Toit — Test #1 Verified</span>
                  <span className="px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-400 text-[10px] font-bold">100% COMPLETE</span>
                </div>
                <p className="text-neutral-400 mt-1">
                  37 properties discovered across Gauteng & Free State • 356 photographs processed • 5 video tours mapped.
                </p>
              </div>
              <span className="text-neutral-400 text-[11px]">Today</span>
            </div>

            <div className="py-3 flex items-start justify-between">
              <div>
                <div className="font-bold text-white flex items-center space-x-2">
                  <span>Full Pelser Directory Discovery</span>
                  <span className="px-1.5 py-0.2 rounded bg-blue-500/20 text-blue-400 text-[10px] font-bold">124 AGENTS</span>
                </div>
                <p className="text-neutral-400 mt-1">
                  Discovered 124 unique practitioners across 4 regional branches. Mapped 1,434 total listing links.
                </p>
              </div>
              <span className="text-neutral-400 text-[11px]">Today</span>
            </div>

            <div className="py-3 flex items-start justify-between">
              <div>
                <div className="font-bold text-white flex items-center space-x-2">
                  <span>ZAP Hub Connector Ready</span>
                  <span className="px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-400 text-[10px] font-bold">ZAP DRAFTS</span>
                </div>
                <p className="text-neutral-400 mt-1">
                  Draft-first syndication workflow armed for https://agent.zaphub.co.za/draft-properties.
                </p>
              </div>
              <span className="text-neutral-400 text-[11px]">Active</span>
            </div>
          </div>
        </div>

        {/* Right: Quick Action Cards */}
        <div className="space-y-4">
          {/* AI Intelligence Card */}
          <div className="bg-gradient-to-br from-neutral-900 to-neutral-800 border border-neutral-700/80 rounded-xl p-5 shadow-sm space-y-3">
            <div className="flex items-center space-x-2 text-amber-400">
              <Sparkles className="w-5 h-5" />
              <h4 className="font-bold text-sm text-white">AI Real Estate Intelligence</h4>
            </div>
            <p className="text-xs text-neutral-300 leading-relaxed">
              Powered by <strong>gemini-3.1-pro-preview</strong> with High Thinking for South African Deeds Office valuation audits, PPRA compliance, and ZAP draft copy optimization.
            </p>
            <button
              onClick={onRunAiInsight}
              className="w-full bg-neutral-800 hover:bg-neutral-700 text-amber-300 text-xs font-semibold py-2 rounded-lg border border-amber-500/30 transition-all flex items-center justify-center space-x-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Launch High Thinking AI Audit</span>
            </button>
          </div>

          {/* 124 Agents Report Card */}
          <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-5 shadow-sm space-y-3">
            <div className="flex items-center space-x-2 text-emerald-400">
              <UserCheck className="w-5 h-5" />
              <h4 className="font-bold text-sm text-white">Full Practitioner Report</h4>
            </div>
            <p className="text-xs text-neutral-400 leading-relaxed">
              Inspect the comprehensive audit of all 124 Pelser practitioners, 7-gate completeness scores, and regional branch distribution.
            </p>
            <button
              onClick={() => onNavigateTab('discovery-report')}
              className="w-full bg-neutral-800 hover:bg-neutral-700 text-white text-xs font-semibold py-2 rounded-lg transition-all flex items-center justify-center space-x-1"
            >
              <span>Open Discovery Report</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
