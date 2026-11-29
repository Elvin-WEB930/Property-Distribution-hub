// src/components/ZapHubView.tsx
import React from 'react';
import { 
  Layers, 
  ExternalLink, 
  CheckCircle2, 
  Clock, 
  Search, 
  Image, 
  Video,
  ArrowUpRight
} from 'lucide-react';
import { ZapDraft } from '../types';

interface ZapHubViewProps {
  zapDrafts: ZapDraft[];
  onOpenCloningWizard: () => void;
}

export const ZapHubView: React.FC<ZapHubViewProps> = ({
  zapDrafts,
  onOpenCloningWizard
}) => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-neutral-800">
        <div>
          <div className="flex items-center space-x-2">
            <span className="px-2.5 py-0.5 rounded bg-emerald-400/20 text-emerald-300 text-xs font-bold border border-emerald-400/30">
              AUTHORISED DESTINATION CONNECTOR
            </span>
            <span className="text-xs text-neutral-400">• agent.zaphub.co.za/draft-properties</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-white mt-1">
            ZAP Hub Draft Properties ({zapDrafts.length})
          </h2>
          <p className="text-xs text-neutral-400 mt-0.5">
            Pre-publication syndication queue. Review cloned draft listings before live portal dissemination.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <a
            href="https://agent.zaphub.co.za/draft-properties"
            target="_blank"
            rel="noreferrer"
            className="flex items-center space-x-1.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-semibold px-4 py-2 rounded-lg border border-neutral-700"
          >
            <span>Open ZAP Agent Portal</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>

          <button
            onClick={onOpenCloningWizard}
            className="flex items-center space-x-1.5 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white text-xs font-semibold px-4 py-2 rounded-lg shadow-sm"
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Clone New Drafts</span>
          </button>
        </div>
      </div>

      {/* Table of Drafts */}
      {zapDrafts.length === 0 ? (
        <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-12 text-center space-y-4">
          <Layers className="w-12 h-12 text-neutral-600 mx-auto" />
          <h3 className="text-base font-bold text-white">No ZAP Drafts Created Yet</h3>
          <p className="text-xs text-neutral-400 max-w-md mx-auto">
            Launch the cloning wizard to transfer your first batch of Pelser property listings into ZAP Hub draft properties.
          </p>
          <button
            onClick={onOpenCloningWizard}
            className="bg-red-600 hover:bg-red-500 text-white text-xs font-bold px-5 py-2.5 rounded-lg shadow-md"
          >
            Launch Cloning Wizard
          </button>
        </div>
      ) : (
        <div className="bg-neutral-900 border border-neutral-800 rounded-xl overflow-hidden shadow-sm">
          <table className="w-full text-left text-xs text-neutral-300">
            <thead className="bg-neutral-800/80 text-[11px] uppercase tracking-wider text-neutral-400 border-b border-neutral-800">
              <tr>
                <th className="py-3 px-4 font-semibold">ZAP Draft Ref</th>
                <th className="py-3 px-4 font-semibold">Master Reference</th>
                <th className="py-3 px-4 font-semibold">Property Title</th>
                <th className="py-3 px-4 font-semibold">Location</th>
                <th className="py-3 px-4 font-semibold">Price</th>
                <th className="py-3 px-3 font-semibold text-center">Media Synced</th>
                <th className="py-3 px-3 font-semibold text-center">ZAP Status</th>
                <th className="py-3 px-4 font-semibold text-right">ZAP Portal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800">
              {zapDrafts.map((draft) => (
                <tr key={draft.id} className="hover:bg-neutral-800/50 transition-colors">
                  <td className="py-3 px-4 font-mono font-bold text-amber-400">
                    {draft.draftReference}
                  </td>
                  <td className="py-3 px-4 font-mono text-neutral-400">
                    {draft.masterPropertyId}
                  </td>
                  <td className="py-3 px-4 font-bold text-white max-w-xs truncate">
                    {draft.title}
                  </td>
                  <td className="py-3 px-4 text-neutral-300">
                    {draft.suburb}, {draft.city}
                  </td>
                  <td className="py-3 px-4 font-bold text-white">
                    {draft.formattedPrice}
                  </td>
                  <td className="py-3 px-3 text-center">
                    <span className="text-[11px] text-neutral-300">
                      {draft.syncedPhotosCount} photos • {draft.syncedVideosCount} tour
                    </span>
                  </td>
                  <td className="py-3 px-3 text-center">
                    <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-bold">
                      DRAFT PENDING
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <a
                      href="https://agent.zaphub.co.za/draft-properties"
                      target="_blank"
                      rel="noreferrer"
                      className="text-amber-400 hover:text-amber-300 text-xs font-semibold inline-flex items-center space-x-1"
                    >
                      <span>Review on ZAP</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
