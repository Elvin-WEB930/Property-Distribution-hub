// src/components/PublicPropertyDetailView.tsx
import React, { useState } from 'react';
import { 
  Bed, 
  Bath, 
  Maximize2, 
  ArrowLeft, 
  MapPin, 
  Phone, 
  Mail, 
  MessageSquare, 
  CheckCircle2, 
  Share2, 
  Calendar,
  Video
} from 'lucide-react';
import { Property } from '../types';

interface PublicPropertyDetailViewProps {
  property: Property;
  onBack: () => void;
}

export const PublicPropertyDetailView: React.FC<PublicPropertyDetailViewProps> = ({
  property,
  onBack
}) => {
  const approvedPhotos = (property.photos || []).filter(ph => ph.approvalStatus !== 'REJECTED');
  const [activePhoto, setActivePhoto] = useState(0);
  const [enquirySent, setEnquirySent] = useState(false);
  const [buyerName, setBuyerName] = useState('');
  const [buyerEmail, setBuyerEmail] = useState('');
  const [buyerPhone, setBuyerPhone] = useState('');
  const [buyerMessage, setBuyerMessage] = useState(`Hi, I am interested in viewing ${property.title} (${property.sourceId}).`);

  const handleSendEnquiry = (e: React.FormEvent) => {
    e.preventDefault();
    setEnquirySent(true);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Back button */}
      <button
        onClick={onBack}
        className="flex items-center space-x-1.5 text-xs text-neutral-400 hover:text-white font-medium cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Property Listings</span>
      </button>

      {/* Main Container */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Photos & Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Main Photo Gallery */}
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl overflow-hidden space-y-3 p-3">
            {approvedPhotos.length > 0 ? (
              <>
                <div className="relative aspect-video w-full rounded-xl overflow-hidden bg-neutral-950">
                  <img
                    src={approvedPhotos[activePhoto]?.url || approvedPhotos[0]?.url}
                    alt={property.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-3 left-3 bg-neutral-950/80 px-2.5 py-1 rounded text-xs font-mono text-white flex items-center space-x-1.5">
                    <span>{property.sourceId}</span>
                    <span className="text-emerald-400">• Verified Original Media</span>
                  </div>
                  <div className="absolute bottom-3 right-3 bg-neutral-950/80 px-2.5 py-1 rounded text-xs text-white">
                    Photo {activePhoto + 1} of {approvedPhotos.length}
                  </div>
                </div>

                {/* Thumbnails */}
                {approvedPhotos.length > 1 && (
                  <div className="flex space-x-2 overflow-x-auto pb-1">
                    {approvedPhotos.slice(0, 16).map((ph, idx) => (
                      <button
                        key={idx}
                        onClick={() => setActivePhoto(idx)}
                        className={`w-20 h-14 rounded-lg overflow-hidden flex-shrink-0 border-2 transition-all cursor-pointer ${
                          activePhoto === idx ? 'border-amber-400 scale-95' : 'border-neutral-800 opacity-70 hover:opacity-100'
                        }`}
                      >
                        <img src={ph.url} alt="" className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <div className="aspect-video w-full rounded-xl bg-neutral-950 flex flex-col items-center justify-center p-6 text-center space-y-3 border border-neutral-800">
                <div className="w-12 h-12 rounded-full bg-neutral-900 border border-neutral-800 flex items-center justify-center text-neutral-400">
                  <Calendar className="w-6 h-6 text-neutral-400" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-white">Authentic Media Pending Verification Re-Sync</h4>
                  <p className="text-xs text-neutral-400 max-w-sm">
                    In compliance with our strict source matching integrity rules, placeholder photos from other properties are not displayed.
                  </p>
                </div>
                <a
                  href={property.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center space-x-1.5 text-xs text-amber-400 hover:text-amber-300 bg-neutral-900 border border-neutral-800 px-3 py-1.5 rounded-lg transition-colors"
                >
                  <span>View Original Listing on Pelser Real Estate</span>
                  <Share2 className="w-3 h-3" />
                </a>
              </div>
            )}
          </div>

          {/* Video Tour Embed */}
          {property.videos?.length > 0 && (
            <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 space-y-3">
              <h3 className="text-sm font-bold text-white flex items-center space-x-2">
                <Video className="w-4 h-4 text-red-500" />
                <span>Virtual Video Walkthrough Tour</span>
              </h3>
              <div className="aspect-video w-full rounded-xl overflow-hidden">
                <iframe
                  src={property.videos[0].embedUrl}
                  title="Virtual Tour"
                  className="w-full h-full border-0"
                  allowFullScreen
                />
              </div>
            </div>
          )}

          {/* Specifications & Overview */}
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 space-y-4">
            <div>
              <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">
                {property.propertyType} • {property.suburb}
              </span>
              <h1 className="text-2xl font-black text-white mt-1">{property.title}</h1>
              <p className="text-xs text-neutral-400 mt-1">{property.address}</p>
            </div>

            {/* Key figures */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-neutral-800/40 p-4 rounded-xl text-xs">
              <div>
                <span className="text-neutral-400">Bedrooms:</span>
                <div className="text-base font-bold text-white mt-0.5">{property.bedrooms} Beds</div>
              </div>
              <div>
                <span className="text-neutral-400">Bathrooms:</span>
                <div className="text-base font-bold text-white mt-0.5">{property.bathrooms} Baths</div>
              </div>
              <div>
                <span className="text-neutral-400">Floor Size:</span>
                <div className="text-base font-bold text-white mt-0.5">{property.floorSize}</div>
              </div>
              <div>
                <span className="text-neutral-400">Erf Size:</span>
                <div className="text-base font-bold text-white mt-0.5">{property.erfSize}</div>
              </div>
            </div>

            {/* Rates & Levies */}
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="bg-neutral-800/30 p-3 rounded-lg flex justify-between">
                <span className="text-neutral-400">Monthly Levies:</span>
                <span className="font-bold text-white">{property.levies}</span>
              </div>
              <div className="bg-neutral-800/30 p-3 rounded-lg flex justify-between">
                <span className="text-neutral-400">Rates & Taxes:</span>
                <span className="font-bold text-white">{property.ratesAndTaxes}</span>
              </div>
            </div>

            {/* Full Description */}
            <div className="pt-2">
              <h3 className="text-sm font-bold text-white mb-2">Property Description</h3>
              <p className="text-xs text-neutral-300 leading-relaxed whitespace-pre-line">
                {property.description}
              </p>
            </div>

            {/* Features */}
            {property.features?.length > 0 && (
              <div className="pt-2">
                <h3 className="text-sm font-bold text-white mb-2">Features & Amenities</h3>
                <div className="flex flex-wrap gap-2 text-xs">
                  {property.features.map((feat, i) => (
                    <span key={i} className="px-2.5 py-1 rounded bg-neutral-800 text-neutral-200 border border-neutral-700">
                      ✓ {feat}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Price & Agent Contact Card */}
        <div className="space-y-6">
          {/* Price Box */}
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 space-y-4 shadow-xl">
            <div>
              <span className="text-xs text-neutral-400">Asking Price</span>
              <div className="text-3xl font-black text-amber-400 mt-1">{property.formattedPrice}</div>
            </div>

            {/* Practitioner Details */}
            <div className="pt-4 border-t border-neutral-800 flex items-center space-x-3">
              <div className="w-12 h-12 rounded-full bg-red-600 flex items-center justify-center font-bold text-white text-base">
                P
              </div>
              <div>
                <span className="text-[11px] text-neutral-400 block">Listing Practitioner</span>
                <h4 className="font-bold text-white text-sm">{property.practitionerName}</h4>
                <span className="text-xs text-amber-400">{property.branchName}</span>
              </div>
            </div>

            {/* Enquiry Form */}
            {enquirySent ? (
              <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs text-center space-y-1">
                <CheckCircle2 className="w-6 h-6 mx-auto mb-1 text-emerald-400" />
                <div className="font-bold">Viewing Request Submitted!</div>
                <p className="text-neutral-300 text-[11px]">
                  {property.practitionerName} will contact you shortly to schedule an appointment.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSendEnquiry} className="space-y-3 pt-2 text-xs">
                <div>
                  <label className="text-neutral-400 block mb-1">Your Full Name:</label>
                  <input
                    type="text"
                    required
                    value={buyerName}
                    onChange={(e) => setBuyerName(e.target.value)}
                    placeholder="e.g. Johan Nel"
                    className="w-full bg-neutral-800 border border-neutral-700 rounded-lg p-2 text-white"
                  />
                </div>
                <div>
                  <label className="text-neutral-400 block mb-1">Your Contact Number:</label>
                  <input
                    type="tel"
                    required
                    value={buyerPhone}
                    onChange={(e) => setBuyerPhone(e.target.value)}
                    placeholder="e.g. 082 123 4567"
                    className="w-full bg-neutral-800 border border-neutral-700 rounded-lg p-2 text-white"
                  />
                </div>
                <div>
                  <label className="text-neutral-400 block mb-1">Your Email Address:</label>
                  <input
                    type="email"
                    required
                    value={buyerEmail}
                    onChange={(e) => setBuyerEmail(e.target.value)}
                    placeholder="e.g. johan@example.co.za"
                    className="w-full bg-neutral-800 border border-neutral-700 rounded-lg p-2 text-white"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white font-bold rounded-lg shadow-md transition-all"
                >
                  Request Private Viewing
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
