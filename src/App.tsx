// src/App.tsx
import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { DashboardView } from './components/DashboardView';
import { AgentDiscoveryReportView } from './components/AgentDiscoveryReportView';
import { PractitionersView } from './components/PractitionersView';
import { PropertiesView } from './components/PropertiesView';
import { MediaVerificationAuditView } from './components/MediaVerificationAuditView';
import { ZapHubView } from './components/ZapHubView';
import { DistributionHubView } from './components/DistributionHubView';
import { SyncEngineView } from './components/SyncEngineView';
import { SyncSchedulesView } from './components/SyncSchedulesView';
import { AuditLogView } from './components/AuditLogView';
import { CloningWizard } from './components/CloningWizard';
import { AiIntelligenceModal } from './components/AiIntelligenceModal';
import { AdminListingModal } from './components/AdminListingModal';
import { PermanentDeleteModal } from './components/PermanentDeleteModal';
import { PublicNavbar } from './components/PublicNavbar';
import { PublicHomeView } from './components/PublicHomeView';
import { PublicAgentsView } from './components/PublicAgentsView';
import { PublicPropertyDetailView } from './components/PublicPropertyDetailView';
import { PublicFooter } from './components/PublicFooter';
import { Practitioner, Property, ZapDraft, UserRole } from './types';

export default function App() {
  const [portalMode, setPortalMode] = useState<'ADMIN' | 'PUBLIC'>('ADMIN');
  const [currentTab, setCurrentTab] = useState<string>('discovery-report');
  const [publicPage, setPublicPage] = useState<string>('home');
  const [userRole, setUserRole] = useState<UserRole>('ELVINCHI_SUPER_ADMIN');

  const [practitioners, setPractitioners] = useState<Practitioner[]>([]);
  const [properties, setProperties] = useState<Property[]>([]);
  const [zapDrafts, setZapDrafts] = useState<ZapDraft[]>([]);
  const [loading, setLoading] = useState(true);

  // Modals state
  const [isCloningWizardOpen, setIsCloningWizardOpen] = useState(false);
  const [aiProperty, setAiProperty] = useState<Property | null>(null);
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  const [editProperty, setEditProperty] = useState<Property | null>(null);
  const [isListingModalOpen, setIsListingModalOpen] = useState(false);
  const [deleteProperty, setDeleteProperty] = useState<Property | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [publicSelectedProperty, setPublicSelectedProperty] = useState<Property | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [pracRes, propRes, zapRes] = await Promise.all([
        fetch('/api/practitioners'),
        fetch('/api/properties'),
        fetch('/api/zap/drafts')
      ]);

      if (pracRes.ok) setPractitioners(await pracRes.json());
      if (propRes.ok) setProperties(await propRes.json());
      if (zapRes.ok) setZapDrafts(await zapRes.json());
    } catch (e) {
      console.error('Error fetching portal data:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleTogglePropertyStatus = async (id: string) => {
    try {
      const res = await fetch(`/api/properties/${id}/toggle-status`, { method: 'PATCH' });
      if (res.ok) {
        const data = await res.json();
        setProperties(prev => prev.map(p => p.id === id ? data.property : p));
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleSaveProperty = async (data: Partial<Property>) => {
    try {
      if (editProperty) {
        const res = await fetch(`/api/properties/${editProperty.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data)
        });
        if (res.ok) {
          const updated = await res.json();
          setProperties(prev => prev.map(p => p.id === editProperty.id ? updated : p));
        }
      } else {
        const res = await fetch('/api/properties', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data)
        });
        if (res.ok) {
          const created = await res.json();
          setProperties(prev => [created, ...prev]);
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteProperty) return;
    try {
      const res = await fetch(`/api/properties/${deleteProperty.id}`, { method: 'DELETE' });
      if (res.ok) {
        setProperties(prev => prev.filter(p => p.id !== deleteProperty.id));
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-white flex flex-col font-sans selection:bg-amber-500 selection:text-neutral-950">
      {portalMode === 'ADMIN' ? (
        <>
          <Header
            currentTab={currentTab}
            setCurrentTab={setCurrentTab}
            portalMode={portalMode}
            setPortalMode={setPortalMode}
            userRole={userRole}
            setUserRole={setUserRole}
            onOpenCloningWizard={() => setIsCloningWizardOpen(true)}
          />

          <main className="flex-1">
            {currentTab === 'dashboard' && (
              <DashboardView
                practitioners={practitioners}
                properties={properties}
                zapDrafts={zapDrafts}
                onNavigateTab={(tab) => setCurrentTab(tab)}
                onOpenCloningWizard={() => setIsCloningWizardOpen(true)}
                onRunAiInsight={() => {
                  if (properties.length > 0) {
                    setAiProperty(properties[0]);
                    setIsAiModalOpen(true);
                  }
                }}
              />
            )}

            {currentTab === 'discovery-report' && (
              <AgentDiscoveryReportView
                onSelectPractitioner={(pId) => setCurrentTab('practitioners')}
                onOpenCloningWizard={() => setIsCloningWizardOpen(true)}
              />
            )}

            {currentTab === 'practitioners' && (
              <PractitionersView
                practitioners={practitioners}
                onSelectPractitioner={(pId) => setCurrentTab('properties')}
                onOpenCloningWizard={() => setIsCloningWizardOpen(true)}
              />
            )}

            {currentTab === 'properties' && (
              <PropertiesView
                properties={properties}
                onToggleStatus={handleTogglePropertyStatus}
                onOpenAiInsight={(propId) => {
                  const p = properties.find(x => x.id === propId);
                  if (p) {
                    setAiProperty(p);
                    setIsAiModalOpen(true);
                  }
                }}
                onOpenCloningWizard={() => setIsCloningWizardOpen(true)}
                onDeleteProperty={(p) => {
                  setDeleteProperty(p);
                  setIsDeleteModalOpen(true);
                }}
                onEditProperty={(p) => {
                  setEditProperty(p);
                  setIsListingModalOpen(true);
                }}
                onCreateProperty={() => {
                  setEditProperty(null);
                  setIsListingModalOpen(true);
                }}
              />
            )}

            {currentTab === 'media-verification' && (
              <MediaVerificationAuditView
                properties={properties}
                onRefreshProperties={fetchData}
                onOpenCloningWizard={() => setIsCloningWizardOpen(true)}
              />
            )}

            {(currentTab === 'distribution-hub' || currentTab === 'zap-hub') && (
              <DistributionHubView
                properties={properties}
                zapDrafts={zapDrafts}
                userRole={userRole}
                onOpenCloningWizard={() => setIsCloningWizardOpen(true)}
                onRefreshProperties={fetchData}
              />
            )}

            {currentTab === 'sync-engine' && (
              <SyncEngineView
                onNavigateToSchedules={() => setCurrentTab('sync-schedules')}
              />
            )}

            {currentTab === 'sync-schedules' && (
              <SyncSchedulesView
                practitioners={practitioners}
              />
            )}

            {currentTab === 'audit-logs' && (
              <AuditLogView />
            )}
          </main>
        </>
      ) : (
        /* Public Client-Facing Portal */
        <div className="flex-1 flex flex-col">
          <PublicNavbar
            onReturnToAdmin={() => setPortalMode('ADMIN')}
            onNavigatePage={(p) => {
              setPublicPage(p);
              setPublicSelectedProperty(null);
            }}
            currentPage={publicPage}
          />

          <main className="flex-1">
            {publicSelectedProperty ? (
              <PublicPropertyDetailView
                property={publicSelectedProperty}
                onBack={() => setPublicSelectedProperty(null)}
              />
            ) : publicPage === 'agents' ? (
              <PublicAgentsView practitioners={practitioners} />
            ) : (
              <PublicHomeView
                properties={properties}
                practitioners={practitioners}
                onSelectProperty={(p) => setPublicSelectedProperty(p)}
              />
            )}
          </main>

          <PublicFooter />
        </div>
      )}

      {/* Global Modals */}
      <CloningWizard
        isOpen={isCloningWizardOpen}
        onClose={() => setIsCloningWizardOpen(false)}
        practitioners={practitioners}
        properties={properties}
        onCloneSuccess={fetchData}
      />

      <AiIntelligenceModal
        isOpen={isAiModalOpen}
        onClose={() => {
          setIsAiModalOpen(false);
          setAiProperty(null);
        }}
        property={aiProperty}
      />

      <AdminListingModal
        isOpen={isListingModalOpen}
        onClose={() => {
          setIsListingModalOpen(false);
          setEditProperty(null);
        }}
        property={editProperty}
        practitioners={practitioners}
        onSave={handleSaveProperty}
      />

      <PermanentDeleteModal
        isOpen={isDeleteModalOpen}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setDeleteProperty(null);
        }}
        property={deleteProperty}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
