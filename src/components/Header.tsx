// src/components/Header.tsx
import React from 'react';
import { 
  Building2, 
  Layers, 
  Globe, 
  ShieldCheck, 
  SlidersHorizontal,
  ChevronDown,
  Sparkles,
  KeyRound,
  Send,
  Home,
  Users,
  FileText,
  Briefcase,
  FolderOpen,
  GitBranch,
  Settings,
  Clock
} from 'lucide-react';
import { UserRole } from '../types';

interface HeaderProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  portalMode: 'ADMIN' | 'PUBLIC';
  setPortalMode: (mode: 'ADMIN' | 'PUBLIC') => void;
  userRole: UserRole;
  setUserRole: (role: UserRole) => void;
  onOpenCloningWizard: () => void;
  onOpenAuthModal?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentTab,
  setCurrentTab,
  portalMode,
  setPortalMode,
  userRole,
  setUserRole,
  onOpenCloningWizard,
  onOpenAuthModal
}) => {
  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'properties', label: 'Master Properties', icon: Building2, badge: '75' },
    { id: 'publishing-centre', label: 'Publishing Centre', icon: Send, badge: 'Syndication' },
    { id: 'platform-integrations', label: 'Platform Integrations', icon: SlidersHorizontal, badge: '5' },
    { id: 'leads-crm', label: 'Leads CRM', icon: Users, badge: 'Pipeline' },
    { id: 'deals', label: 'Deals & Conveyancing', icon: Briefcase },
    { id: 'documents', label: 'Document Library', icon: FolderOpen },
    { id: 'ai-studios', label: 'AI Studios', icon: Sparkles, badge: 'High AI' },
    { id: 'practitioners', label: 'Practitioners', icon: Users, badge: '124' },
    { id: 'branches', label: 'Branches', icon: GitBranch },
    { id: 'audit-logs', label: 'Audit Trail', icon: Clock },
    { id: 'settings', label: 'Settings', icon: Settings }
  ];

  return (
    <header className="bg-neutral-900 border-b border-neutral-800 text-white sticky top-0 z-50 shadow-md">
      {/* Top Banner: Brand Identity & Environment Switcher */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-4 border-b border-neutral-800/80">
        
        {/* Left: PELSER ONE Primary Brand */}
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 rounded-lg bg-[#C8102E] flex items-center justify-center font-black text-base tracking-tighter text-white shadow-md border border-red-500/40">
            P
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-black text-lg tracking-tight text-white flex items-center space-x-1">
                <span>PELSER</span>
                <span className="text-[#C8102E]">ONE</span>
              </span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-neutral-800 text-neutral-300 border border-neutral-700 font-mono">
                v2.5 PRO
              </span>
            </div>
            <div className="text-[11px] text-neutral-400 font-medium">
              Your Property Partner, 365 Days a Year
            </div>
          </div>

          <div className="hidden lg:block h-6 w-px bg-neutral-800 ml-2" />

          {/* Discreet Technology Attribution */}
          <div className="hidden lg:flex items-center space-x-1.5 px-2 py-0.5 rounded bg-neutral-950/80 text-[10px] text-neutral-400 border border-neutral-800">
            <span className="text-neutral-500">Platform:</span>
            <span className="font-semibold text-neutral-300">ELVINCHI (Pty) Ltd</span>
            <span className="text-neutral-600">• Technology Owner</span>
          </div>
        </div>

        {/* Right Controls: Mode Toggle, Role Switcher, Auth & Wizard */}
        <div className="flex items-center space-x-2.5 flex-wrap gap-y-2">
          
          {/* Environment Switcher: Public Marketplace vs Secure Portal */}
          <button
            onClick={() => setPortalMode(portalMode === 'ADMIN' ? 'PUBLIC' : 'ADMIN')}
            className={`flex items-center space-x-1.5 text-xs px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer ${
              portalMode === 'PUBLIC'
                ? 'bg-[#C8102E] text-white shadow-sm'
                : 'bg-neutral-800 hover:bg-neutral-700 text-neutral-200 border border-neutral-700'
            }`}
            title="Toggle between Public Property Marketplace and Secure Pelser Management Portal"
          >
            <Globe className="w-3.5 h-3.5" />
            <span>{portalMode === 'ADMIN' ? 'View Public Marketplace' : 'Return to Secure Portal'}</span>
          </button>

          {/* Role-Based Access Control (RBAC) */}
          <div className="flex items-center space-x-1.5 bg-neutral-800/90 px-2.5 py-1.5 rounded-lg border border-neutral-700/80 text-xs">
            <ShieldCheck className="w-3.5 h-3.5 text-[#C8102E]" />
            <select
              value={userRole}
              onChange={(e) => setUserRole(e.target.value as UserRole)}
              className="bg-transparent text-neutral-200 text-xs font-semibold focus:outline-none cursor-pointer pr-1"
            >
              <option value="PLATFORM_OWNER" className="bg-neutral-900 text-white">Platform Owner</option>
              <option value="PLATFORM_ADMIN" className="bg-neutral-900 text-white">Platform Administrator</option>
              <option value="BRANCH_ADMIN" className="bg-neutral-900 text-white">Branch Administrator (Gauteng)</option>
              <option value="SENIOR_PROPERTY_PRACTITIONER" className="bg-neutral-900 text-white">Senior Practitioner (Henco Du Toit)</option>
              <option value="PROPERTY_PRACTITIONER" className="bg-neutral-900 text-white">Property Practitioner (Abigail Lang)</option>
              <option value="EXTERNAL_PARTNER" className="bg-neutral-900 text-white">External Partner</option>
            </select>
          </div>

          {/* Auth Button */}
          {onOpenAuthModal && (
            <button
              onClick={onOpenAuthModal}
              className="flex items-center space-x-1 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-xs px-2.5 py-1.5 rounded-lg border border-neutral-700 cursor-pointer"
              title="Secure OTP Authentication Status"
            >
              <KeyRound className="w-3 h-3 text-emerald-400" />
              <span>OTP Session</span>
            </button>
          )}

          {/* Multi-Portal Cloning Wizard Trigger */}
          {portalMode === 'ADMIN' && (
            <button
              onClick={onOpenCloningWizard}
              className="flex items-center space-x-1.5 bg-gradient-to-r from-red-600 to-[#C8102E] hover:from-red-500 hover:to-red-600 text-white text-xs font-bold px-3 py-1.5 rounded-lg shadow-sm transition-all cursor-pointer"
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Cloning Wizard</span>
            </button>
          )}
        </div>
      </div>

      {/* Admin Tab Navigation */}
      {portalMode === 'ADMIN' && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-1 overflow-x-auto scrollbar-none py-1">
            {tabs.map((tab) => {
              const isActive = currentTab === tab.id || 
                (tab.id === 'publishing-centre' && (currentTab === 'distribution-hub' || currentTab === 'zap-hub' || currentTab === 'sync-engine' || currentTab === 'sync-schedules')) ||
                (tab.id === 'platform-integrations' && currentTab === 'platform-integrations');
              const Icon = tab.icon;

              return (
                <button
                  key={tab.id}
                  onClick={() => setCurrentTab(tab.id)}
                  className={`flex items-center space-x-1.5 px-3 py-2 text-xs font-semibold rounded-t-lg transition-colors whitespace-nowrap cursor-pointer ${
                    isActive
                      ? 'bg-neutral-800 text-white border-b-2 border-[#C8102E]'
                      : 'text-neutral-400 hover:text-neutral-200 hover:bg-neutral-800/40'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-[#C8102E]' : 'text-neutral-500'}`} />
                  <span>{tab.label}</span>
                  {tab.badge && (
                    <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                      isActive ? 'bg-[#C8102E]/20 text-red-300' : 'bg-neutral-800 text-neutral-400'
                    }`}>
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
};
