// src/components/PropertiesView.tsx
import React, { useState } from 'react';
import { 
  Building2, 
  Search, 
  Filter, 
  ExternalLink, 
  Image, 
  Video, 
  Sparkles, 
  CheckCircle2, 
  Clock, 
  Layers,
  Bed,
  Bath,
  Maximize2,
  Trash2,
  Edit,
  Eye,
  Plus
} from 'lucide-react';
import { Property } from '../types';

interface PropertiesViewProps {
  properties: Property[];
  onToggleStatus: (propertyId: string) => void;
  onOpenAiInsight: (propertyId: string) => void;
  onOpenCloningWizard: () => void;
  onDeleteProperty: (property: Property) => void;
  onEditProperty: (property: Property) => void;
  onCreateProperty: () => void;
}

export const PropertiesView: React.FC<PropertiesViewProps> = ({
  properties,
  onToggleStatus,
  onOpenAiInsight,
  onOpenCloningWizard,
  onDeleteProperty,
  onEditProperty,
  onCreateProperty
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);

  const types = Array.from(new Set(properties.map(p => p.propertyType))).filter(Boolean);

  const filtered = properties.filter(p => {
    const matchesSearch = p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          p.suburb.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          p.masterReference.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          p.practitionerName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = typeFilter === 'ALL' || p.propertyType === typeFilter;
    const matchesStatus = statusFilter === 'ALL' || p.status === statusFilter;
    return matchesSearch && matchesType && matchesStatus;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-neutral-800">
        <div>
          <div className="flex items-center space-x-2">
            <span className="px-2.5 py-0.5 rounded bg-amber-400/20 text-amber-300 text-xs font-bold border border-amber-400/30">
              ELVINCHI MASTER REPOSITORY
            </span>
            <span className="text-xs text-neutral-400">• PEL → ELV → ZAP Mapping</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-white mt-1">
            Master Property Records ({properties.length})
          </h2>
          <p className="text-xs text-neutral-400 mt-0.5">
            Verified property listings with high-res media, South African rates & levies, and duplicate protection.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={onCreateProperty}
            className="flex items-center space-x-1.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-medium px-3.5 py-2 rounded-lg border border-neutral-700 transition-all"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create Master Listing</span>
          </button>

          <button
            onClick={onOpenCloningWizard}
            className="flex items-center space-x-1.5 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white text-xs font-semibold px-4 py-2 rounded-lg shadow-sm"
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Clone to ZAP</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by title, suburb, ref (ELV-), or practitioner..."
            className="w-full bg-neutral-900 border border-neutral-800 rounded-lg pl-9 pr-3 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-400"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Property Type */}
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="bg-neutral-900 border border-neutral-800 rounded-lg px-3 py-2 text-xs text-neutral-200 focus:outline-none focus:border-amber-400"
          >
            <option value="ALL">All Types</option>
            {types.map((t, i) => (
              <option key={i} value={t}>{t}</option>
            ))}
          </select>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-neutral-900 border border-neutral-800 rounded-lg px-3 py-2 text-xs text-neutral-200 focus:outline-none focus:border-amber-400"
          >
            <option value="ALL">All Statuses</option>
            <option value="ACTIVE">ACTIVE Only</option>
            <option value="INACTIVE">INACTIVE Only</option>
          </select>
        </div>
      </div>

      {/* Property Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((property) => {
          const activePhotos = (property.photos || []).filter(ph => ph.approvalStatus !== 'REJECTED');
          const hasVerifiedPhotos = activePhotos.length > 0;
          const isZapSynced = property.zapStatus === 'DRAFT_CREATED' || property.zapStatus === 'SYNCED';

          return (
            <div
              key={property.id}
              className="bg-neutral-900 border border-neutral-800 rounded-xl overflow-hidden shadow-sm hover:border-neutral-700 transition-all flex flex-col justify-between"
            >
              <div>
                {/* Photo & Badges */}
                <div className="relative h-48 bg-neutral-950 overflow-hidden">
                  {hasVerifiedPhotos ? (
                    <>
                      <img
                        src={activePhotos[0].url}
                        alt={property.title}
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-emerald-500/90 text-white font-mono text-[9px] font-bold flex items-center space-x-1 shadow-sm">
                        <CheckCircle2 className="w-2.5 h-2.5" />
                        <span>VERIFIED ({activePhotos.length})</span>
                      </div>
                    </>
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-neutral-950 p-4 text-center space-y-1.5 border-b border-neutral-800/80">
                      <div className="w-9 h-9 rounded-full bg-neutral-900 border border-neutral-800 flex items-center justify-center text-neutral-500">
                        <Image className="w-4 h-4 text-neutral-400" />
                      </div>
                      <span className="text-[11px] font-semibold text-neutral-300">Media Pending Live Sync</span>
                      <span className="text-[10px] text-neutral-400">Zero false media attached</span>
                      <a
                        href={property.sourceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[10px] text-amber-400 hover:underline flex items-center space-x-1 pt-0.5"
                      >
                        <span>Pelser Listing Page</span>
                        <ExternalLink className="w-2.5 h-2.5" />
                      </a>
                    </div>
                  )}

                  <div className="absolute top-2 left-2 flex items-center space-x-1.5">
                    <span className="px-2 py-0.5 rounded bg-neutral-900/90 text-white font-mono font-bold text-[10px] border border-neutral-700">
                      {property.masterReference}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-red-600/90 text-white font-mono text-[10px]">
                      {property.sourceId}
                    </span>
                  </div>

                  <div className="absolute top-2 right-2 flex items-center space-x-1">
                    <button
                      onClick={() => onToggleStatus(property.id)}
                      className={`px-2 py-0.5 rounded text-[10px] font-bold tracking-wider uppercase transition-all ${
                        property.status === 'ACTIVE'
                          ? 'bg-emerald-500 text-white shadow-sm'
                          : 'bg-neutral-700 text-neutral-300'
                      }`}
                      title="Click to toggle Active/Inactive state"
                    >
                      {property.status}
                    </button>
                  </div>

                  {hasVerifiedPhotos && (
                    <div className="absolute bottom-2 left-2 flex items-center space-x-2 text-[11px] text-white bg-neutral-950/70 px-2 py-0.5 rounded">
                      <span className="flex items-center space-x-1">
                        <Image className="w-3 h-3" />
                        <span>{property.photos.length}</span>
                      </span>
                      {property.videos?.length > 0 && (
                        <span className="flex items-center space-x-1 text-red-400">
                          <Video className="w-3 h-3" />
                          <span>{property.videos.length} Tour</span>
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* Body Content */}
                <div className="p-4 space-y-2">
                  <div className="flex items-baseline justify-between">
                    <span className="text-lg font-black text-amber-400">{property.formattedPrice}</span>
                    <span className="text-xs text-neutral-400 font-medium">{property.propertyType}</span>
                  </div>

                  <h3 className="font-bold text-white text-sm line-clamp-1">{property.title}</h3>
                  <p className="text-xs text-neutral-400">{property.suburb}, {property.city}</p>

                  {/* Room Specs */}
                  <div className="flex items-center space-x-4 text-xs text-neutral-300 pt-1">
                    <span className="flex items-center space-x-1">
                      <Bed className="w-3.5 h-3.5 text-neutral-400" />
                      <span>{property.bedrooms} Beds</span>
                    </span>
                    <span className="flex items-center space-x-1">
                      <Bath className="w-3.5 h-3.5 text-neutral-400" />
                      <span>{property.bathrooms} Baths</span>
                    </span>
                    <span className="flex items-center space-x-1">
                      <Maximize2 className="w-3.5 h-3.5 text-neutral-400" />
                      <span>{property.floorSize}</span>
                    </span>
                  </div>

                  {/* Practitioner & ZAP Status */}
                  <div className="pt-2 border-t border-neutral-800 text-xs flex justify-between items-center text-neutral-400">
                    <span className="font-medium text-neutral-300 truncate max-w-[160px]">
                      {property.practitionerName}
                    </span>
                    {isZapSynced ? (
                      <span className="text-emerald-400 font-medium flex items-center space-x-1">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>{property.zapDraftId || 'ZAP Draft'}</span>
                      </span>
                    ) : (
                      <span className="text-neutral-500 font-mono text-[10px]">
                        Not on ZAP
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Bottom Actions */}
              <div className="p-3 bg-neutral-800/40 border-t border-neutral-800 flex items-center justify-between">
                <button
                  onClick={() => setSelectedProperty(property)}
                  className="flex items-center space-x-1 text-xs text-neutral-300 hover:text-white font-medium"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Inspect</span>
                </button>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => onOpenAiInsight(property.id)}
                    className="p-1.5 rounded bg-neutral-800 hover:bg-neutral-700 text-amber-400 hover:text-amber-300"
                    title="Gemini 3.1 Pro High Thinking Analysis"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => onEditProperty(property)}
                    className="p-1.5 rounded bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white"
                    title="Edit Master Property"
                  >
                    <Edit className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => onDeleteProperty(property)}
                    className="p-1.5 rounded bg-neutral-800 hover:bg-red-950/60 text-neutral-400 hover:text-red-400"
                    title="Permanently Delete Property"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Property Inspection Modal */}
      {selectedProperty && (
        <div className="fixed inset-0 bg-neutral-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
              <div>
                <span className="text-[11px] font-mono text-amber-400">{selectedProperty.masterReference}</span>
                <h3 className="text-lg font-bold text-white">{selectedProperty.title}</h3>
              </div>
              <button
                onClick={() => setSelectedProperty(null)}
                className="text-neutral-400 hover:text-white text-sm"
              >
                ✕
              </button>
            </div>

            {/* Media Gallery */}
            <div className="grid grid-cols-3 gap-2">
              {selectedProperty.photos.slice(0, 3).map((ph, idx) => (
                <img
                  key={idx}
                  src={ph.url}
                  alt={ph.caption || 'Property'}
                  className="h-28 w-full object-cover rounded-lg border border-neutral-700"
                />
              ))}
            </div>

            {/* Video Tour Embed */}
            {selectedProperty.videos?.length > 0 && (
              <div className="bg-neutral-950 p-3 rounded-lg border border-neutral-800 space-y-2">
                <span className="text-xs font-bold text-red-400 flex items-center space-x-1">
                  <Video className="w-3.5 h-3.5" />
                  <span>Virtual Video Tour</span>
                </span>
                <div className="aspect-video w-full rounded overflow-hidden">
                  <iframe
                    src={selectedProperty.videos[0].embedUrl}
                    title="Video Tour"
                    className="w-full h-full border-0"
                    allowFullScreen
                  />
                </div>
              </div>
            )}

            {/* Specs */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs bg-neutral-800/60 p-3 rounded-lg">
              <div>
                <span className="text-neutral-400">Price:</span>
                <div className="font-bold text-amber-400">{selectedProperty.formattedPrice}</div>
              </div>
              <div>
                <span className="text-neutral-400">Bedrooms:</span>
                <div className="font-bold text-white">{selectedProperty.bedrooms}</div>
              </div>
              <div>
                <span className="text-neutral-400">Bathrooms:</span>
                <div className="font-bold text-white">{selectedProperty.bathrooms}</div>
              </div>
              <div>
                <span className="text-neutral-400">Floor Size:</span>
                <div className="font-bold text-white">{selectedProperty.floorSize}</div>
              </div>
              <div>
                <span className="text-neutral-400">Rates & Taxes:</span>
                <div className="font-bold text-white">{selectedProperty.ratesAndTaxes}</div>
              </div>
              <div>
                <span className="text-neutral-400">Levies:</span>
                <div className="font-bold text-white">{selectedProperty.levies}</div>
              </div>
              <div>
                <span className="text-neutral-400">Practitioner:</span>
                <div className="font-bold text-white truncate">{selectedProperty.practitionerName}</div>
              </div>
              <div>
                <span className="text-neutral-400">ZAP Status:</span>
                <div className="font-bold text-emerald-400">{selectedProperty.zapStatus}</div>
              </div>
            </div>

            {/* Description */}
            <div>
              <span className="text-xs text-neutral-400 font-semibold block mb-1">Description:</span>
              <p className="text-xs text-neutral-300 leading-relaxed bg-neutral-800/40 p-3 rounded-lg">
                {selectedProperty.description}
              </p>
            </div>

            <div className="pt-2 flex items-center space-x-3">
              <a
                href={selectedProperty.sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="flex-1 py-2 bg-neutral-800 hover:bg-neutral-700 text-white rounded text-xs font-semibold text-center block"
              >
                Open Original Pelser Listing →
              </a>
              <button
                onClick={() => {
                  setSelectedProperty(null);
                  onOpenAiInsight(selectedProperty.id);
                }}
                className="flex-1 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-neutral-950 font-bold rounded text-xs text-center flex items-center justify-center space-x-1.5"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Run High Thinking Audit</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
