// src/components/PublicHomeView.tsx
import React, { useState } from 'react';
import { Search, Bed, Bath, Maximize2, MapPin, Phone, MessageSquare, ExternalLink, CheckCircle2, Image as ImageIcon } from 'lucide-react';
import { Property, Practitioner } from '../types';

interface PublicHomeViewProps {
  properties: Property[];
  practitioners: Practitioner[];
  onSelectProperty: (property: Property) => void;
}

export const PublicHomeView: React.FC<PublicHomeViewProps> = ({
  properties,
  practitioners,
  onSelectProperty
}) => {
  const [search, setSearch] = useState('');
  const [type, setType] = useState('ALL');

  const activeProps = properties.filter(p => p.status === 'ACTIVE');
  const filtered = activeProps.filter(p => {
    const matchesSearch = p.title.toLowerCase().includes(search.toLowerCase()) ||
                          p.suburb.toLowerCase().includes(search.toLowerCase()) ||
                          p.city.toLowerCase().includes(search.toLowerCase());
    const matchesType = type === 'ALL' || p.propertyType === type;
    return matchesSearch && matchesType;
  });

  return (
    <div className="space-y-12 pb-16">
      {/* Hero Section */}
      <div className="relative bg-neutral-900 border-b border-neutral-800 py-16 px-4 sm:px-6 lg:px-8 text-center overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-neutral-800/40 via-neutral-900 to-neutral-950 pointer-events-none" />
        <div className="relative z-10 max-w-3xl mx-auto space-y-4">
          <span className="px-3 py-1 rounded-full bg-red-600/20 text-red-400 text-xs font-bold border border-red-600/30">
            PELSER REAL ESTATE PORTFOLIO
          </span>
          <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
            Find Your Dream Home in South Africa
          </h1>
          <p className="text-sm text-neutral-300">
            Explore active residential and commercial properties represented by our accredited practitioners.
          </p>

          {/* Search bar */}
          <div className="pt-4 flex flex-col sm:flex-row items-center gap-2 max-w-xl mx-auto">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search suburb, city, or property type..."
                className="w-full bg-neutral-800 border border-neutral-700 rounded-lg pl-9 pr-3 py-2.5 text-xs text-white placeholder-neutral-400 focus:outline-none focus:border-amber-400"
              />
            </div>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400 w-full sm:w-auto"
            >
              <option value="ALL">All Types</option>
              <option value="House">Houses</option>
              <option value="Apartment">Apartments / Flats</option>
              <option value="Townhouse">Townhouses</option>
              <option value="Farm">Farms</option>
              <option value="Commercial">Commercial</option>
            </select>
          </div>
        </div>
      </div>

      {/* Property Listings Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-lg font-bold text-white">
            Available Properties For Sale ({filtered.length})
          </h2>
          <span className="text-xs text-neutral-400">Direct from Pelser Practitioners</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((property) => {
            const activePhotos = (property.photos || []).filter(ph => ph.approvalStatus !== 'REJECTED');
            return (
              <div
                key={property.id}
                onClick={() => onSelectProperty(property)}
                className="bg-neutral-900 border border-neutral-800 rounded-xl overflow-hidden hover:border-neutral-700 transition-all cursor-pointer shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="h-48 bg-neutral-950 overflow-hidden relative">
                    {activePhotos.length > 0 ? (
                      <>
                        <img
                          src={activePhotos[0].url}
                          alt={property.title}
                          className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                        />
                        <div className="absolute bottom-2 left-2 bg-neutral-950/80 px-2 py-0.5 rounded text-[10px] text-white flex items-center space-x-1">
                          <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                          <span>{activePhotos.length} Photos</span>
                        </div>
                      </>
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center space-y-1">
                        <div className="w-8 h-8 rounded-full bg-neutral-900 border border-neutral-800 flex items-center justify-center text-neutral-500">
                          <ImageIcon className="w-4 h-4 text-neutral-400" />
                        </div>
                        <span className="text-[11px] font-semibold text-neutral-300">Media Pending Live Sync</span>
                        <span className="text-[10px] text-neutral-400">Zero false media attached</span>
                      </div>
                    )}
                  <div className="absolute top-2 left-2 bg-neutral-950/80 px-2 py-0.5 rounded text-[10px] text-white font-mono">
                    {property.sourceId}
                  </div>
                  <div className="absolute bottom-2 right-2 bg-amber-400 text-neutral-950 font-black text-xs px-2 py-1 rounded shadow">
                    {property.formattedPrice}
                  </div>
                </div>

                <div className="p-4 space-y-2">
                  <span className="text-[10px] text-neutral-400 font-bold uppercase tracking-wider block">
                    {property.propertyType} • {property.suburb}
                  </span>
                  <h3 className="font-bold text-white text-sm line-clamp-1">{property.title}</h3>
                  
                  <div className="flex items-center space-x-4 text-xs text-neutral-300 pt-1">
                    <span className="flex items-center space-x-1">
                      <Bed className="w-3.5 h-3.5 text-neutral-400" />
                      <span>{property.bedrooms}</span>
                    </span>
                    <span className="flex items-center space-x-1">
                      <Bath className="w-3.5 h-3.5 text-neutral-400" />
                      <span>{property.bathrooms}</span>
                    </span>
                    <span className="flex items-center space-x-1">
                      <Maximize2 className="w-3.5 h-3.5 text-neutral-400" />
                      <span>{property.floorSize}</span>
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-3 bg-neutral-800/40 border-t border-neutral-800 flex justify-between items-center text-xs">
                <span className="text-neutral-400 font-medium truncate max-w-[170px]">
                  Agent: {property.practitionerName}
                </span>
                <span className="text-amber-400 font-semibold hover:underline">
                  View Listing →
                </span>
              </div>
            </div>
          );
        })}
        </div>
      </div>
    </div>
  );
};
