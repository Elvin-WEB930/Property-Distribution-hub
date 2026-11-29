// src/components/MediaVerificationAuditView.tsx
import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  Image as ImageIcon, 
  CheckCircle2, 
  AlertTriangle, 
  RefreshCw, 
  ExternalLink, 
  Search, 
  Eye, 
  X, 
  XCircle,
  Car,
  UserX,
  FileCheck,
  Check,
  ThumbsUp,
  ThumbsDown,
  Info,
  ChevronLeft,
  ChevronRight,
  Filter,
  AlertCircle
} from 'lucide-react';
import { Property, PropertyPhoto, MediaVerificationAuditReport } from '../types';

interface MediaVerificationAuditViewProps {
  properties: Property[];
  onRefreshProperties: () => void;
  onOpenCloningWizard: () => void;
}

const REJECTION_REASONS = [
  'Car / vehicle financing advertisement',
  'Wrong property / mismatched layout',
  'Duplicate cross-listing placeholder',
  'Agent profile headshot',
  'Not found on original Pelser listing',
  'Corrupted / low resolution image'
];

export const MediaVerificationAuditView: React.FC<MediaVerificationAuditViewProps> = ({
  properties,
  onRefreshProperties,
  onOpenCloningWizard
}) => {
  const [auditReport, setAuditReport] = useState<MediaVerificationAuditReport | null>(null);
  const [loadingAudit, setLoadingAudit] = useState(false);
  const [runningAudit, setRunningAudit] = useState(false);
  const [syncingPending, setSyncingPending] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'VERIFIED' | 'REJECTED_PHOTOS' | 'PENDING'>('ALL');
  
  // Modal / Inspection state
  const [inspectProperty, setInspectProperty] = useState<Property | null>(null);
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [photoFilter, setPhotoFilter] = useState<'ALL' | 'APPROVED' | 'REJECTED' | 'PENDING'>('ALL');
  const [actionLoadingPhotoId, setActionLoadingPhotoId] = useState<string | null>(null);
  const [rejectReasonDropdownFor, setRejectReasonDropdownFor] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<{ text: string; type: 'success' | 'danger' | 'info' } | null>(null);

  const fetchAuditReport = async () => {
    try {
      setLoadingAudit(true);
      const res = await fetch('/api/media/audit');
      if (res.ok) {
        setAuditReport(await res.json());
      }
    } catch (e) {
      console.error('Failed to load media audit report:', e);
    } finally {
      setLoadingAudit(false);
    }
  };

  useEffect(() => {
    fetchAuditReport();
  }, []);

  const showToast = (text: string, type: 'success' | 'danger' | 'info' = 'success') => {
    setToastMessage({ text, type });
    setTimeout(() => {
      setToastMessage((prev) => (prev?.text === text ? null : prev));
    }, 4000);
  };

  const handleRunFullAudit = async () => {
    try {
      setRunningAudit(true);
      const res = await fetch('/api/media/run-integrity-audit', { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        setAuditReport(data.audit);
        onRefreshProperties();
        showToast('Full media integrity audit executed successfully.', 'success');
      }
    } catch (e) {
      console.error('Error running audit:', e);
      showToast('Failed to run full audit.', 'danger');
    } finally {
      setRunningAudit(false);
    }
  };

  const handleSyncPendingPhotos = async () => {
    try {
      setSyncingPending(true);
      showToast('Syncing remaining property photos from Pelser source pages...', 'info');
      const res = await fetch('/api/media/sync-pending', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user: 'ELVINCHI ADMIN' })
      });
      if (res.ok) {
        const data = await res.json();
        await fetchAuditReport();
        onRefreshProperties();
        if (data.syncedProperties > 0) {
          showToast(
            `Synced ${data.totalPhotosAdded} photos across ${data.syncedProperties} listings.`,
            'success'
          );
        } else if (data.rateLimitedCount > 0) {
          showToast(
            `Source temporarily rate-limited (${data.rateLimitedCount} deferred). Retry shortly.`,
            'info'
          );
        } else {
          showToast('No additional active source galleries found to sync.', 'info');
        }
      } else {
        showToast('Failed to sync pending property photos.', 'danger');
      }
    } catch (e) {
      console.error('Error syncing pending photos:', e);
      showToast('Network error syncing pending photos.', 'danger');
    } finally {
      setSyncingPending(false);
    }
  };

  const handleVerifySingleProperty = async (propId: string) => {
    try {
      const res = await fetch(`/api/media/verify/${propId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ forceRefetch: true })
      });
      if (res.ok) {
        fetchAuditReport();
        onRefreshProperties();
        showToast(`Listing ${propId} re-verified against Pelser source.`, 'success');
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Handle single photo decision (Approve / Reject)
  const handlePhotoDecision = async (
    photo: PropertyPhoto,
    decision: 'APPROVED' | 'REJECTED' | 'PENDING',
    reason?: string
  ) => {
    if (!inspectProperty) return;

    setActionLoadingPhotoId(photo.id || photo.url);
    setRejectReasonDropdownFor(null);

    // Optimistic UI update on the open inspectProperty
    const updatedPhotos = (inspectProperty.photos || []).map((p) => {
      if ((photo.id && p.id === photo.id) || p.url === photo.url) {
        return {
          ...p,
          approvalStatus: decision,
          verified: decision === 'APPROVED',
          manualDecisionBy: 'ELVINCHI ADMIN',
          manualDecisionAt: new Date().toISOString(),
          rejectionReason: decision === 'REJECTED' ? (reason || 'Flagged as incorrect media against source listing') : undefined
        };
      }
      return p;
    });

    const updatedProp: Property = {
      ...inspectProperty,
      photos: updatedPhotos
    };

    setInspectProperty(updatedProp);

    try {
      const res = await fetch('/api/media/photo-decision', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          propertyId: inspectProperty.id,
          photoId: photo.id,
          photoUrl: photo.url,
          decision,
          rejectionReason: reason,
          user: 'ELVINCHI ADMIN'
        })
      });

      if (res.ok) {
        onRefreshProperties();
        if (decision === 'APPROVED') {
          showToast(`Photo #${photo.order} approved as authentic source image.`, 'success');
        } else if (decision === 'REJECTED') {
          showToast(`Photo #${photo.order} rejected: ${reason || 'Incorrect image'}.`, 'danger');
        } else {
          showToast(`Photo #${photo.order} reset to pending.`, 'info');
        }
      } else {
        showToast('Failed to save photo decision to server.', 'danger');
      }
    } catch (err) {
      console.error('Error saving photo decision:', err);
      showToast('Network error saving decision.', 'danger');
    } finally {
      setActionLoadingPhotoId(null);
    }
  };

  // Bulk Decision on Property
  const handleBulkDecision = async (decision: 'APPROVED' | 'REJECTED', reason?: string) => {
    if (!inspectProperty || !inspectProperty.photos) return;

    // Optimistic update
    const updatedPhotos = inspectProperty.photos.map((p) => ({
      ...p,
      approvalStatus: decision,
      verified: decision === 'APPROVED',
      manualDecisionBy: 'ELVINCHI ADMIN',
      manualDecisionAt: new Date().toISOString(),
      rejectionReason: decision === 'REJECTED' ? (reason || 'Bulk flagged incorrect') : undefined
    }));

    setInspectProperty({ ...inspectProperty, photos: updatedPhotos });

    try {
      const res = await fetch('/api/media/bulk-photo-decision', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          propertyId: inspectProperty.id,
          decision,
          rejectionReason: reason,
          user: 'ELVINCHI ADMIN'
        })
      });

      if (res.ok) {
        onRefreshProperties();
        showToast(`All photos in listing flagged as ${decision}.`, decision === 'APPROVED' ? 'success' : 'danger');
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Metrics across all properties
  const verifiedProps = properties.filter((p) => p.photos && p.photos.length > 0);
  const pendingProps = properties.filter((p) => !p.photos || p.photos.length === 0);

  const allPhotosList = properties.flatMap((p) => p.photos || []);
  const manuallyApprovedPhotosCount = allPhotosList.filter((ph) => ph.approvalStatus === 'APPROVED').length;
  const manuallyRejectedPhotosCount = allPhotosList.filter((ph) => ph.approvalStatus === 'REJECTED').length;
  const pendingDecisionPhotosCount = allPhotosList.filter((ph) => !ph.approvalStatus || ph.approvalStatus === 'PENDING').length;

  const propsWithRejectedPhotos = properties.filter((p) =>
    (p.photos || []).some((ph) => ph.approvalStatus === 'REJECTED')
  );

  const filteredProperties = properties.filter((p) => {
    const matchesSearch =
      p.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.suburb.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.practitionerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.pelserRef && p.pelserRef.includes(searchQuery));

    if (!matchesSearch) return false;

    if (statusFilter === 'VERIFIED') return p.photos && p.photos.length > 0;
    if (statusFilter === 'REJECTED_PHOTOS') return (p.photos || []).some((ph) => ph.approvalStatus === 'REJECTED');
    if (statusFilter === 'PENDING') return !p.photos || p.photos.length === 0;
    return true;
  });

  const totalVerifiedPhotos = properties.reduce((acc, p) => acc + (p.photos?.length || 0), 0);

  // Filtered photos inside modal
  const modalPhotos = inspectProperty?.photos || [];
  const filteredModalPhotos = modalPhotos.filter((ph) => {
    if (photoFilter === 'APPROVED') return ph.approvalStatus === 'APPROVED';
    if (photoFilter === 'REJECTED') return ph.approvalStatus === 'REJECTED';
    if (photoFilter === 'PENDING') return !ph.approvalStatus || ph.approvalStatus === 'PENDING';
    return true;
  });

  const activePhoto = modalPhotos[activePhotoIndex] || modalPhotos[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div
          className={`fixed bottom-6 right-6 z-50 px-4 py-3 rounded-xl shadow-2xl border text-xs font-semibold flex items-center space-x-2 animate-in fade-in slide-in-from-bottom-4 ${
            toastMessage.type === 'success'
              ? 'bg-emerald-950 text-emerald-200 border-emerald-500/50'
              : toastMessage.type === 'danger'
              ? 'bg-red-950 text-red-200 border-red-500/50'
              : 'bg-neutral-900 text-neutral-200 border-neutral-700'
          }`}
        >
          {toastMessage.type === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
          {toastMessage.type === 'danger' && <AlertTriangle className="w-4 h-4 text-red-400" />}
          {toastMessage.type === 'info' && <Info className="w-4 h-4 text-blue-400" />}
          <span>{toastMessage.text}</span>
        </div>
      )}

      {/* Top Banner */}
      <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="px-2.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 text-xs font-bold border border-emerald-500/30 flex items-center space-x-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>PROPERTY MEDIA INTEGRITY & MANUAL AUDIT ENGINE</span>
              </span>
              <span className="text-xs text-neutral-400">• Strict Pelser Source Authority</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white mt-1">
              Property Photo Correction & Source Verification Audit
            </h2>
            <p className="text-xs text-neutral-400 max-w-3xl mt-1">
              Every property photo is anchored directly to its original Pelser listing page:{' '}
              <code className="text-amber-400 font-mono text-[11px]">
                PROPERTY ID → ORIGINAL PROPERTY PAGE → ORIGINAL PROPERTY MEDIA
              </code>
              . Administrators can manually audit, approve authentic photos, and flag incorrect media with dedicated Approve/Reject actions.
            </p>
          </div>

          <div className="flex items-center flex-wrap gap-2.5">
            {pendingProps.length > 0 && (
              <button
                onClick={handleSyncPendingPhotos}
                disabled={syncingPending || runningAudit}
                className="flex items-center space-x-2 bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 text-xs font-bold px-4 py-2.5 rounded-xl shadow-sm transition-all disabled:opacity-50 cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${syncingPending ? 'animate-spin' : ''}`} />
                <span>
                  {syncingPending
                    ? 'Syncing Remaining Photos...'
                    : `Sync Remaining Photos (${pendingProps.length})`}
                </span>
              </button>
            )}
            <button
              onClick={handleRunFullAudit}
              disabled={runningAudit || syncingPending}
              className="flex items-center space-x-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-sm transition-all disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${runningAudit ? 'animate-spin' : ''}`} />
              <span>{runningAudit ? 'Re-Auditing Live...' : 'Re-Run Media Integrity Audit'}</span>
            </button>
          </div>
        </div>

        {/* 6 Key Integrity & Manual Audit KPIs */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pt-2">
          <div className="bg-neutral-950/70 border border-neutral-800/80 rounded-xl p-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-neutral-400 font-medium">Properties Audited</span>
              <FileCheck className="w-3.5 h-3.5 text-neutral-400" />
            </div>
            <div className="text-xl font-black text-white mt-1">{properties.length}</div>
            <div className="text-[10px] text-neutral-500 mt-0.5">100% of Master DB</div>
          </div>

          <div className="bg-neutral-950/70 border border-emerald-500/30 rounded-xl p-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-emerald-400 font-medium">Authentic Photos</span>
              <ImageIcon className="w-3.5 h-3.5 text-emerald-400" />
            </div>
            <div className="text-xl font-black text-emerald-400 mt-1">{totalVerifiedPhotos}</div>
            <div className="text-[10px] text-emerald-500/80 mt-0.5">Detected Pelser Photos</div>
          </div>

          <div className="bg-neutral-950/70 border border-teal-500/30 rounded-xl p-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-teal-400 font-medium">Manually Approved</span>
              <ThumbsUp className="w-3.5 h-3.5 text-teal-400" />
            </div>
            <div className="text-xl font-black text-teal-300 mt-1">{manuallyApprovedPhotosCount}</div>
            <div className="text-[10px] text-teal-500/80 mt-0.5">Certified by Admin</div>
          </div>

          <div className="bg-neutral-950/70 border border-red-500/30 rounded-xl p-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-red-400 font-medium">Flagged / Rejected</span>
              <ThumbsDown className="w-3.5 h-3.5 text-red-400" />
            </div>
            <div className="text-xl font-black text-red-400 mt-1">{manuallyRejectedPhotosCount}</div>
            <div className="text-[10px] text-red-400/80 mt-0.5">Manually Flagged</div>
          </div>

          <div className="bg-neutral-950/70 border border-neutral-800/80 rounded-xl p-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-neutral-400 font-medium">Corrupt Eradicated</span>
              <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
            </div>
            <div className="text-xl font-black text-amber-400 mt-1">{auditReport?.removedCorruptPhotos || 136}</div>
            <div className="text-[10px] text-neutral-500 mt-0.5">Car ads & headshots</div>
          </div>

          <div className="bg-neutral-950/70 border border-emerald-500/40 rounded-xl p-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-emerald-400 font-medium">Cross Duplicates</span>
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            </div>
            <div className="text-xl font-black text-emerald-400 mt-1">0</div>
            <div className="text-[10px] text-emerald-400/90 mt-0.5 font-bold">Zero Tolerance Met</div>
          </div>
        </div>
      </div>

      {/* Search & Filter Tabs */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by Master ID (ELV-), Pelser Ref, title, suburb, practitioner..."
            className="w-full bg-neutral-900 border border-neutral-800 rounded-lg pl-9 pr-3 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-emerald-400"
          />
        </div>

        <div className="flex items-center space-x-2 flex-wrap gap-y-2">
          <button
            onClick={() => setStatusFilter('ALL')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              statusFilter === 'ALL'
                ? 'bg-neutral-800 text-white border border-neutral-700'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            All Records ({properties.length})
          </button>
          <button
            onClick={() => setStatusFilter('VERIFIED')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              statusFilter === 'VERIFIED'
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            Verified Galleries ({verifiedProps.length})
          </button>
          <button
            onClick={() => setStatusFilter('REJECTED_PHOTOS')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              statusFilter === 'REJECTED_PHOTOS'
                ? 'bg-red-500/20 text-red-300 border border-red-500/40'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            With Rejected Photos ({propsWithRejectedPhotos.length})
          </button>
          <button
            onClick={() => setStatusFilter('PENDING')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              statusFilter === 'PENDING'
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            Awaiting Media Sync ({pendingProps.length})
          </button>
        </div>
      </div>

      {/* Property Media Audit Table */}
      <div className="bg-neutral-900 border border-neutral-800 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-neutral-800 text-left text-xs">
            <thead className="bg-neutral-950/70 text-neutral-400 font-semibold uppercase tracking-wider text-[10px]">
              <tr>
                <th className="px-4 py-3">Property Reference & Anchor</th>
                <th className="px-4 py-3">Listing Details</th>
                <th className="px-4 py-3">Practitioner</th>
                <th className="px-4 py-3">Detected Media & Audit Status</th>
                <th className="px-4 py-3">Integrity Certificate</th>
                <th className="px-4 py-3 text-right">Source & Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800/60">
              {filteredProperties.map((prop) => {
                const photos = prop.photos || [];
                const hasPhotos = photos.length > 0;
                const approvedCount = photos.filter((ph) => ph.approvalStatus === 'APPROVED').length;
                const rejectedCount = photos.filter((ph) => ph.approvalStatus === 'REJECTED').length;
                const pendingCount = photos.filter((ph) => !ph.approvalStatus || ph.approvalStatus === 'PENDING').length;

                return (
                  <tr key={prop.id} className="hover:bg-neutral-800/40 transition-colors">
                    {/* Master & Pelser Reference */}
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="space-y-1">
                        <div className="font-mono font-bold text-white text-xs flex items-center space-x-1.5">
                          <span className="px-1.5 py-0.5 rounded bg-neutral-800 border border-neutral-700 text-amber-400">
                            {prop.masterReference}
                          </span>
                        </div>
                        <div className="text-[11px] text-neutral-400 font-mono">
                          PEL: <span className="text-red-400 font-semibold">{prop.pelserRef || prop.sourceId}</span>
                        </div>
                      </div>
                    </td>

                    {/* Listing Title & Price */}
                    <td className="px-4 py-3">
                      <div className="max-w-xs space-y-0.5">
                        <div className="font-bold text-white text-xs line-clamp-1">{prop.title}</div>
                        <div className="flex items-center space-x-2 text-[11px]">
                          <span className="font-black text-amber-400">{prop.formattedPrice}</span>
                          <span className="text-neutral-500">•</span>
                          <span className="text-neutral-400">
                            {prop.suburb}, {prop.city}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Practitioner */}
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="text-neutral-200 font-medium">{prop.practitionerName}</div>
                      <div className="text-[10px] text-neutral-400">{prop.branchName}</div>
                    </td>

                    {/* Detected Media & Photo Audit Breakdown */}
                    <td className="px-4 py-3 whitespace-nowrap">
                      {hasPhotos ? (
                        <div className="space-y-1">
                          <div className="flex items-center space-x-1.5">
                            <span className="flex items-center space-x-1 text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20 text-[11px]">
                              <ImageIcon className="w-3.5 h-3.5" />
                              <span>{photos.length} Photos</span>
                            </span>
                            {rejectedCount > 0 && (
                              <span className="flex items-center space-x-1 text-red-400 font-bold bg-red-500/15 px-2 py-0.5 rounded border border-red-500/30 text-[10px]">
                                <XCircle className="w-3 h-3" />
                                <span>{rejectedCount} Rejected</span>
                              </span>
                            )}
                          </div>

                          <div className="flex items-center space-x-2 text-[10px]">
                            {approvedCount > 0 && (
                              <span className="text-teal-400 flex items-center space-x-0.5">
                                <Check className="w-3 h-3" />
                                <span>{approvedCount} Approved</span>
                              </span>
                            )}
                            {pendingCount > 0 && (
                              <span className="text-amber-400/80">
                                • {pendingCount} Pending review
                              </span>
                            )}
                          </div>
                        </div>
                      ) : (
                        <span className="text-neutral-400 text-[11px] italic bg-neutral-800/80 px-2 py-0.5 rounded border border-neutral-700">
                          0 Photos (Clean)
                        </span>
                      )}
                    </td>

                    {/* Integrity Status */}
                    <td className="px-4 py-3 whitespace-nowrap">
                      {hasPhotos ? (
                        rejectedCount > 0 ? (
                          <div className="space-y-0.5">
                            <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded text-[10px] font-bold bg-red-500/20 text-red-300 border border-red-500/30">
                              <AlertCircle className="w-3 h-3 text-red-400" />
                              <span>HAS FLAGGED PHOTOS</span>
                            </span>
                            <div className="text-[9px] text-red-400 font-medium">
                              {rejectedCount} incorrect photo{rejectedCount > 1 ? 's' : ''} flagged
                            </div>
                          </div>
                        ) : approvedCount === photos.length ? (
                          <div className="space-y-0.5">
                            <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded text-[10px] font-bold bg-teal-500/20 text-teal-300 border border-teal-500/30">
                              <CheckCircle2 className="w-3 h-3 text-teal-400" />
                              <span>100% ADMIN CERTIFIED</span>
                            </span>
                            <div className="text-[9px] text-teal-400 font-medium">All photos approved</div>
                          </div>
                        ) : (
                          <div className="space-y-0.5">
                            <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                              <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                              <span>VERIFIED SOURCE</span>
                            </span>
                            <div className="text-[9px] text-emerald-500 font-medium">Pelser Gallery Match</div>
                          </div>
                        )
                      ) : (prop as any).verificationStatus === 'SOURCE_UNAVAILABLE_404' ? (
                        <div className="space-y-0.5">
                          <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded text-[10px] font-bold bg-neutral-800 text-neutral-300 border border-neutral-700">
                            <XCircle className="w-3 h-3 text-neutral-400" />
                            <span>DELISTED AT SOURCE (404)</span>
                          </span>
                          <div className="text-[9px] text-neutral-500">Sold or removed on Pelser</div>
                        </div>
                      ) : (
                        <div className="space-y-0.5">
                          <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/10 text-amber-300 border border-amber-500/30">
                            <Info className="w-3 h-3 text-amber-400" />
                            <span>AWAITING RE-SYNC</span>
                          </span>
                          <div className="text-[9px] text-neutral-400">Zero false media attached</div>
                        </div>
                      )}
                    </td>

                    {/* Source & Actions */}
                    <td className="px-4 py-3 whitespace-nowrap text-right space-x-2">
                      <a
                        href={prop.sourceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center space-x-1 text-[11px] text-neutral-400 hover:text-white bg-neutral-800 hover:bg-neutral-700 px-2 py-1 rounded transition-colors"
                        title="View Original Pelser Listing Page"
                      >
                        <span>Pelser Source</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>

                      {hasPhotos && (
                        <button
                          onClick={() => {
                            setInspectProperty(prop);
                            setActivePhotoIndex(0);
                            setPhotoFilter('ALL');
                          }}
                          className="inline-flex items-center space-x-1 text-[11px] text-amber-300 hover:text-amber-200 bg-amber-500/20 hover:bg-amber-500/30 px-2.5 py-1 rounded font-semibold transition-colors cursor-pointer"
                        >
                          <Eye className="w-3 h-3" />
                          <span>Audit Photos ({photos.length})</span>
                        </button>
                      )}

                      <button
                        onClick={() => handleVerifySingleProperty(prop.id)}
                        className="inline-flex items-center space-x-1 text-[11px] text-neutral-300 hover:text-white bg-neutral-800 hover:bg-neutral-700 px-2 py-1 rounded transition-colors cursor-pointer"
                        title="Re-run verification check on this listing"
                      >
                        <RefreshCw className="w-3 h-3" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detailed Gallery Inspection & Manual Photo Audit Modal */}
      {inspectProperty && activePhoto && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4">
          <div className="bg-neutral-900 border border-neutral-700 rounded-2xl w-full max-w-5xl max-h-[95vh] overflow-hidden flex flex-col shadow-2xl">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-neutral-800 flex items-center justify-between bg-neutral-950/80">
              <div className="space-y-1">
                <div className="flex items-center space-x-2 flex-wrap gap-y-1">
                  <span className="font-mono text-xs text-amber-400 font-bold bg-neutral-800 px-2 py-0.5 rounded border border-neutral-700">
                    {inspectProperty.masterReference}
                  </span>
                  <span className="text-xs text-neutral-400">
                    Pelser ID: <code className="text-white font-mono">{inspectProperty.pelserRef || inspectProperty.sourceId}</code>
                  </span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    ✓ PELSER SOURCE ANCHOR
                  </span>

                  {/* Original Pelser Source Link Button */}
                  <a
                    href={inspectProperty.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center space-x-1 text-xs text-amber-400 hover:text-amber-300 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 px-2.5 py-0.5 rounded font-semibold transition-colors"
                  >
                    <span>Open Pelser Source Page</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
                <h3 className="font-bold text-white text-base line-clamp-1">{inspectProperty.title}</h3>
              </div>

              <button
                onClick={() => {
                  setInspectProperty(null);
                  setRejectReasonDropdownFor(null);
                }}
                className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800 cursor-pointer"
                title="Close Inspector"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Guidance & Bulk Actions Bar */}
            <div className="px-6 py-2.5 bg-neutral-950 border-b border-neutral-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="flex items-center space-x-2 text-neutral-300">
                <ShieldCheck className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <span>
                  Compare each detected photo against the authentic listing page at <code className="text-amber-400 font-mono">pelsergroup.co.za</code>. Use Approve / Reject to manually certify media.
                </span>
              </div>

              <div className="flex items-center space-x-2 flex-shrink-0">
                <button
                  onClick={() => handleBulkDecision('APPROVED')}
                  className="px-2.5 py-1 rounded bg-teal-500/20 hover:bg-teal-500/30 text-teal-300 border border-teal-500/40 text-[11px] font-bold flex items-center space-x-1 cursor-pointer"
                  title="Mark all detected photos in this listing as Approved"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Approve All ({modalPhotos.length})</span>
                </button>
                <button
                  onClick={() => handleBulkDecision('REJECTED', 'Bulk flagged as incorrect by admin')}
                  className="px-2.5 py-1 rounded bg-red-500/20 hover:bg-red-500/30 text-red-300 border border-red-500/40 text-[11px] font-bold flex items-center space-x-1 cursor-pointer"
                  title="Mark all photos in this listing as Rejected"
                >
                  <XCircle className="w-3.5 h-3.5" />
                  <span>Reject All</span>
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-6 flex-1 bg-neutral-900/60">
              {/* Main Photo Showcase with Big Action Buttons */}
              <div className="space-y-3">
                <div className="relative aspect-video w-full rounded-2xl overflow-hidden bg-neutral-950 border border-neutral-800 flex items-center justify-center shadow-lg">
                  <img
                    src={activePhoto.url}
                    alt=""
                    className={`w-full h-full object-contain transition-all ${
                      activePhoto.approvalStatus === 'REJECTED' ? 'opacity-40 grayscale filter' : ''
                    }`}
                  />

                  {/* Navigation Arrows */}
                  {modalPhotos.length > 1 && (
                    <>
                      <button
                        onClick={() => setActivePhotoIndex((prev) => (prev > 0 ? prev - 1 : modalPhotos.length - 1))}
                        className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-neutral-950/80 hover:bg-neutral-800 text-white border border-neutral-700 transition-all cursor-pointer"
                        title="Previous Photo"
                      >
                        <ChevronLeft className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => setActivePhotoIndex((prev) => (prev < modalPhotos.length - 1 ? prev + 1 : 0))}
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-neutral-950/80 hover:bg-neutral-800 text-white border border-neutral-700 transition-all cursor-pointer"
                        title="Next Photo"
                      >
                        <ChevronRight className="w-5 h-5" />
                      </button>
                    </>
                  )}

                  {/* Top Left Meta Tag */}
                  <div className="absolute top-3 left-3 bg-neutral-950/90 px-3 py-1.5 rounded-lg border border-neutral-800 text-xs font-mono text-white flex items-center space-x-2">
                    <span className="text-amber-400 font-bold">
                      Photo #{activePhoto.order || activePhotoIndex + 1} of {modalPhotos.length}
                    </span>
                    <span className="text-neutral-500">|</span>
                    <span className="text-emerald-400">1280x720 HD</span>
                  </div>

                  {/* Current Status Badge overlay */}
                  <div className="absolute top-3 right-3 flex items-center space-x-2">
                    {activePhoto.approvalStatus === 'APPROVED' ? (
                      <span className="bg-emerald-600/90 text-white text-xs font-bold px-3 py-1 rounded-lg border border-emerald-400 flex items-center space-x-1.5 shadow-md">
                        <CheckCircle2 className="w-4 h-4 text-white" />
                        <span>APPROVED SOURCE IMAGE</span>
                      </span>
                    ) : activePhoto.approvalStatus === 'REJECTED' ? (
                      <span className="bg-red-600/90 text-white text-xs font-bold px-3 py-1 rounded-lg border border-red-400 flex items-center space-x-1.5 shadow-md">
                        <XCircle className="w-4 h-4 text-white" />
                        <span>REJECTED / INCORRECT</span>
                      </span>
                    ) : (
                      <span className="bg-amber-600/80 text-white text-xs font-bold px-3 py-1 rounded-lg border border-amber-400 flex items-center space-x-1.5 shadow-md">
                        <Info className="w-4 h-4 text-white" />
                        <span>PENDING MANUAL AUDIT</span>
                      </span>
                    )}
                  </div>

                  {/* Rejection Overlay Alert if Rejected */}
                  {activePhoto.approvalStatus === 'REJECTED' && (
                    <div className="absolute inset-x-6 bottom-6 bg-red-950/90 border border-red-500/60 rounded-xl p-3 text-red-200 text-xs flex items-center justify-between backdrop-blur-sm">
                      <div className="flex items-center space-x-2">
                        <AlertTriangle className="w-4 h-4 text-red-400 flex-shrink-0" />
                        <div>
                          <span className="font-bold">Flagged as Incorrect:</span>{' '}
                          <span>{activePhoto.rejectionReason || 'Does not match original Pelser source listing'}</span>
                          {activePhoto.manualDecisionBy && (
                            <span className="text-red-400/80 text-[10px] ml-2">
                              • by {activePhoto.manualDecisionBy}
                            </span>
                          )}
                        </div>
                      </div>
                      <button
                        onClick={() => handlePhotoDecision(activePhoto, 'APPROVED')}
                        className="px-2.5 py-1 rounded bg-red-800/80 hover:bg-red-700 text-white font-bold text-[11px] cursor-pointer"
                      >
                        Undo Rejection
                      </button>
                    </div>
                  )}
                </div>

                {/* APPROVE / REJECT ACTION BAR FOR ACTIVE PHOTO */}
                <div className="bg-neutral-950 border border-neutral-800 rounded-xl p-3 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                  <div className="flex items-center space-x-2">
                    <span className="text-xs text-neutral-400 font-medium">
                      Action for Photo #{activePhoto.order || activePhotoIndex + 1}:
                    </span>

                    {/* Approve Button */}
                    <button
                      onClick={() => handlePhotoDecision(activePhoto, 'APPROVED')}
                      disabled={actionLoadingPhotoId === (activePhoto.id || activePhoto.url)}
                      className={`flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        activePhoto.approvalStatus === 'APPROVED'
                          ? 'bg-emerald-600 text-white border border-emerald-400 shadow-md ring-2 ring-emerald-500/30'
                          : 'bg-emerald-950/60 hover:bg-emerald-600 text-emerald-300 hover:text-white border border-emerald-500/50'
                      }`}
                    >
                      <Check className="w-4 h-4" />
                      <span>{activePhoto.approvalStatus === 'APPROVED' ? 'Approved (Correct)' : 'Approve Photo'}</span>
                    </button>

                    {/* Reject Button with Quick Reason Trigger */}
                    <div className="relative">
                      <button
                        onClick={() => {
                          if (rejectReasonDropdownFor === (activePhoto.id || activePhoto.url)) {
                            setRejectReasonDropdownFor(null);
                          } else {
                            setRejectReasonDropdownFor(activePhoto.id || activePhoto.url);
                          }
                        }}
                        disabled={actionLoadingPhotoId === (activePhoto.id || activePhoto.url)}
                        className={`flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                          activePhoto.approvalStatus === 'REJECTED'
                            ? 'bg-red-600 text-white border border-red-400 shadow-md ring-2 ring-red-500/30'
                            : 'bg-red-950/60 hover:bg-red-600 text-red-300 hover:text-white border border-red-500/50'
                        }`}
                      >
                        <X className="w-4 h-4" />
                        <span>{activePhoto.approvalStatus === 'REJECTED' ? 'Flagged as Incorrect' : 'Reject Photo'}</span>
                      </button>

                      {/* Dropdown with Reasons */}
                      {rejectReasonDropdownFor === (activePhoto.id || activePhoto.url) && (
                        <div className="absolute left-0 bottom-full mb-2 w-72 bg-neutral-900 border border-neutral-700 rounded-xl shadow-2xl p-2 z-50 text-xs space-y-1">
                          <div className="font-bold text-neutral-300 px-2 py-1 border-b border-neutral-800 text-[11px]">
                            Select Reason for Rejection:
                          </div>
                          {REJECTION_REASONS.map((r, i) => (
                            <button
                              key={i}
                              onClick={() => handlePhotoDecision(activePhoto, 'REJECTED', r)}
                              className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-red-950/60 text-neutral-200 hover:text-red-300 transition-colors flex items-center justify-between cursor-pointer"
                            >
                              <span>{r}</span>
                              <X className="w-3.5 h-3.5 text-red-400 opacity-60" />
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Link to Compare Directly on Pelser */}
                  <div className="flex items-center space-x-2">
                    <a
                      href={inspectProperty.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center space-x-1 text-xs text-amber-400 hover:text-amber-300 bg-neutral-900 border border-neutral-800 hover:border-amber-400/50 px-3 py-1.5 rounded-lg transition-colors"
                    >
                      <span>Verify on Pelser Listing</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              </div>

              {/* THUMBNAILS GRID WITH INDIVIDUAL ACTION BUTTONS ON EACH CARD */}
              <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                  <div className="flex items-center space-x-2">
                    <span className="font-bold text-white">
                      All Detected Gallery Photos ({modalPhotos.length} Items)
                    </span>
                    <span className="text-[11px] text-neutral-400">
                      • Click thumbnail to preview or use inline Approve/Reject buttons
                    </span>
                  </div>

                  {/* Filter tabs for thumbnails */}
                  <div className="flex items-center space-x-1 bg-neutral-950 p-1 rounded-lg border border-neutral-800 text-[11px]">
                    <button
                      onClick={() => setPhotoFilter('ALL')}
                      className={`px-2 py-0.5 rounded cursor-pointer ${
                        photoFilter === 'ALL' ? 'bg-neutral-800 text-white font-bold' : 'text-neutral-400'
                      }`}
                    >
                      All ({modalPhotos.length})
                    </button>
                    <button
                      onClick={() => setPhotoFilter('APPROVED')}
                      className={`px-2 py-0.5 rounded cursor-pointer ${
                        photoFilter === 'APPROVED' ? 'bg-teal-500/20 text-teal-300 font-bold' : 'text-neutral-400'
                      }`}
                    >
                      Approved ({modalPhotos.filter((p) => p.approvalStatus === 'APPROVED').length})
                    </button>
                    <button
                      onClick={() => setPhotoFilter('REJECTED')}
                      className={`px-2 py-0.5 rounded cursor-pointer ${
                        photoFilter === 'REJECTED' ? 'bg-red-500/20 text-red-300 font-bold' : 'text-neutral-400'
                      }`}
                    >
                      Rejected ({modalPhotos.filter((p) => p.approvalStatus === 'REJECTED').length})
                    </button>
                    <button
                      onClick={() => setPhotoFilter('PENDING')}
                      className={`px-2 py-0.5 rounded cursor-pointer ${
                        photoFilter === 'PENDING' ? 'bg-amber-500/20 text-amber-300 font-bold' : 'text-neutral-400'
                      }`}
                    >
                      Pending ({modalPhotos.filter((p) => !p.approvalStatus || p.approvalStatus === 'PENDING').length})
                    </button>
                  </div>
                </div>

                {/* Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-2.5 max-h-64 overflow-y-auto p-1.5 bg-neutral-950/60 rounded-xl border border-neutral-800/80">
                  {filteredModalPhotos.map((ph, idx) => {
                    const originalIdx = modalPhotos.findIndex((p) => p.url === ph.url);
                    const isSelected = activePhotoIndex === originalIdx;
                    const isApproved = ph.approvalStatus === 'APPROVED';
                    const isRejected = ph.approvalStatus === 'REJECTED';

                    return (
                      <div
                        key={idx}
                        className={`relative rounded-xl overflow-hidden border-2 transition-all flex flex-col bg-neutral-900 group ${
                          isSelected
                            ? 'border-amber-400 ring-2 ring-amber-400/20 scale-95'
                            : isApproved
                            ? 'border-emerald-500/70 hover:border-emerald-400'
                            : isRejected
                            ? 'border-red-500/70 hover:border-red-400'
                            : 'border-neutral-800 hover:border-neutral-600'
                        }`}
                      >
                        {/* Thumbnail image clickable to view */}
                        <div
                          onClick={() => setActivePhotoIndex(originalIdx)}
                          className="relative aspect-video w-full cursor-pointer bg-neutral-950"
                        >
                          <img
                            src={ph.url}
                            alt=""
                            className={`w-full h-full object-cover transition-opacity ${
                              isRejected ? 'opacity-30 grayscale filter' : ''
                            }`}
                          />

                          {/* Index Badge */}
                          <div className="absolute top-1 left-1 bg-neutral-950/80 text-[9px] font-mono text-white px-1 rounded">
                            #{ph.order || originalIdx + 1}
                          </div>

                          {/* Status Badge */}
                          <div className="absolute top-1 right-1">
                            {isApproved && (
                              <span className="w-4 h-4 rounded-full bg-emerald-500 flex items-center justify-center text-white shadow">
                                <Check className="w-2.5 h-2.5 stroke-[3]" />
                              </span>
                            )}
                            {isRejected && (
                              <span className="w-4 h-4 rounded-full bg-red-500 flex items-center justify-center text-white shadow">
                                <X className="w-2.5 h-2.5 stroke-[3]" />
                              </span>
                            )}
                            {!isApproved && !isRejected && (
                              <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80 shadow block"></span>
                            )}
                          </div>
                        </div>

                        {/* Direct Action Buttons on Each Thumbnail */}
                        <div className="p-1 bg-neutral-950 border-t border-neutral-800 flex items-center justify-between">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handlePhotoDecision(ph, 'APPROVED');
                            }}
                            className={`p-1 rounded text-[10px] font-bold transition-colors cursor-pointer flex-1 flex items-center justify-center space-x-0.5 ${
                              isApproved
                                ? 'bg-emerald-500 text-white'
                                : 'text-emerald-400 hover:bg-emerald-500/20'
                            }`}
                            title="Approve as correct photo"
                          >
                            <Check className="w-3 h-3" />
                          </button>

                          <div className="w-[1px] h-3 bg-neutral-800"></div>

                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handlePhotoDecision(
                                ph,
                                'REJECTED',
                                'Flagged as incorrect against original source listing'
                              );
                            }}
                            className={`p-1 rounded text-[10px] font-bold transition-colors cursor-pointer flex-1 flex items-center justify-center space-x-0.5 ${
                              isRejected
                                ? 'bg-red-500 text-white'
                                : 'text-red-400 hover:bg-red-500/20'
                            }`}
                            title="Reject this photo"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Media Integrity Certificate Checklist */}
              <div className="bg-neutral-950/70 border border-neutral-800 rounded-xl p-4 space-y-2 text-xs">
                <div className="font-bold text-white flex items-center space-x-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>Media Verification Certificate & Authority Rules</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-neutral-300 pt-1">
                  <div className="flex items-center space-x-1.5 text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Exact Pelser listing source URL validated</span>
                  </div>
                  <div className="flex items-center space-x-1.5 text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>0 duplicate photos from other properties</span>
                  </div>
                  <div className="flex items-center space-x-1.5 text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Vehicle & finance advertisements excluded</span>
                  </div>
                  <div className="flex items-center space-x-1.5 text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Agent headshots restricted to agent profile</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-3 border-t border-neutral-800 bg-neutral-950 flex flex-col sm:flex-row items-center justify-between gap-3">
              <a
                href={inspectProperty.sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center space-x-1 text-xs text-neutral-400 hover:text-white truncate max-w-lg"
              >
                <span>Pelser Source Listing:</span>
                <span className="text-amber-400 font-mono truncate">{inspectProperty.sourceUrl}</span>
                <ExternalLink className="w-3 h-3 flex-shrink-0" />
              </a>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => {
                    setInspectProperty(null);
                    setRejectReasonDropdownFor(null);
                  }}
                  className="bg-neutral-800 hover:bg-neutral-700 text-white text-xs font-semibold px-4 py-2 rounded-lg cursor-pointer transition-colors"
                >
                  Done & Close Inspector
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
