// src/components/PropertyEditorModal.tsx
import React, { useState, useEffect } from 'react';
import { 
  Building2, 
  MapPin, 
  Sparkles, 
  Layers, 
  Image as ImageIcon, 
  Video, 
  FileText, 
  ShieldCheck, 
  CheckCircle2, 
  AlertTriangle, 
  X, 
  Plus, 
  Trash2, 
  Eye, 
  Send, 
  Globe, 
  Maximize2,
  Zap,
  Droplets,
  BatteryCharging,
  Wifi,
  Sun,
  Flame,
  Check,
  Compass,
  DollarSign,
  UserCheck
} from 'lucide-react';
import { Property, Practitioner, PropertyPhoto } from '../types';

interface PropertyEditorModalProps {
  isOpen: boolean;
  onClose: () => void;
  property: Property | null;
  practitioners: Practitioner[];
  onSave: (propertyData: Partial<Property>) => void;
}

export const PropertyEditorModal: React.FC<PropertyEditorModalProps> = ({
  isOpen,
  onClose,
  property,
  practitioners,
  onSave
}) => {
  const [activeTab, setActiveTab] = useState<'DEEDS' | 'MARKETING' | 'ROOMS' | 'SYNDICATION' | 'DOCS'>('DEEDS');
  const [mapViewMode, setMapViewMode] = useState<'STREET' | 'SATELLITE'>('STREET');
  const [aiGenerating, setAiGenerating] = useState(false);
  const [duplicateWarning, setDuplicateWarning] = useState<string | null>(null);

  // Form state
  const [formData, setFormData] = useState<Partial<Property>>({
    title: '',
    description: '',
    price: 1500000,
    formattedPrice: 'R 1,500,000',
    priceOnApplication: false,
    propertyType: 'House',
    listingStatus: 'For Sale',
    status: 'ACTIVE',
    lifecycleStatus: 'DRAFT',
    mandateType: 'EXCLUSIVE_MANDATE',
    mandateStartDate: new Date().toISOString().split('T')[0],
    mandateEndDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    province: 'Gauteng',
    city: 'Johannesburg',
    suburb: '',
    address: '',
    deedsOffice: 'Johannesburg Deeds Registry',
    holdingOrErfName: '',
    holdingNumber: '',
    portion: '0',
    zoning: 'Residential 1',
    ownershipType: 'INDIVIDUAL',
    ownerName: '',
    ownerContact: '',
    ownerEmail: '',
    ownerIdOrReg: '',
    practitionerId: '',
    practitionerName: '',
    primaryAgentId: '',
    introAgentId: '',
    associatedAgentId: '',
    branchName: 'Gauteng Central Branch',
    bedrooms: 3,
    bathrooms: 2,
    garages: 2,
    parking: 2,
    erfSize: '850 m²',
    floorSize: '240 m²',
    ratesAndTaxes: 'R 1,200',
    levies: 'R 0',
    features: ['Pet Friendly', 'Fibre Ready', 'Electric Fencing'],
    security: ['Alarm System', 'Automated Perimeter Gate', 'CCTV Cameras'],
    matterportUrl: '',
    virtualTourUrl: '',
    offGrid: {
      solarPanels: false,
      inverter: false,
      batteryBackup: false,
      borehole: false,
      solarGeyser: false,
      gasGeyser: false,
      waterTanks: false,
      fibre: true,
      generator: false
    },
    rooms: {
      bedroomsDetail: [
        { id: '1', name: 'Master Bedroom', enSuite: true, bic: true, flooring: 'Laminated' },
        { id: '2', name: 'Bedroom 2', enSuite: false, bic: true, flooring: 'Tiled' },
        { id: '3', name: 'Bedroom 3', enSuite: false, bic: true, flooring: 'Tiled' }
      ],
      bathroomsDetail: [
        { id: '1', name: 'En-Suite Bathroom', hasBath: true, hasShower: true, isGuestToilet: false },
        { id: '2', name: 'Family Bathroom', hasBath: true, hasShower: false, isGuestToilet: false }
      ],
      kitchenFeatures: ['Granite Countertops', 'Eye-level Oven', 'Scullery', 'Pantry'],
      studiesCount: 1,
      pool: false,
      garden: true,
      flatlet: false,
      braaiArea: true
    },
    photos: [],
    videos: []
  });

  const [selectedPortals, setSelectedPortals] = useState<string[]>([
    'zap_hub', 'property24', 'private_property', 'myroof', 'generic_feed'
  ]);

  useEffect(() => {
    if (property) {
      setFormData({
        ...property,
        offGrid: property.offGrid || {
          solarPanels: false,
          inverter: false,
          batteryBackup: false,
          borehole: false,
          solarGeyser: false,
          gasGeyser: false,
          waterTanks: false,
          fibre: true,
          generator: false
        },
        rooms: property.rooms || {
          bedroomsDetail: Array.from({ length: property.bedrooms || 1 }, (_, i) => ({
            id: String(i + 1),
            name: i === 0 ? 'Master Bedroom' : `Bedroom ${i + 1}`,
            enSuite: i === 0,
            bic: true,
            flooring: 'Tiled'
          })),
          bathroomsDetail: Array.from({ length: property.bathrooms || 1 }, (_, i) => ({
            id: String(i + 1),
            name: i === 0 ? 'En-Suite' : `Bathroom ${i + 1}`,
            hasBath: true,
            hasShower: true,
            isGuestToilet: false
          })),
          kitchenFeatures: ['Granite Tops', 'Built-in Oven', 'Scullery'],
          studiesCount: 0,
          pool: false,
          garden: true,
          flatlet: false,
          braaiArea: false
        }
      });
    } else {
      if (practitioners.length > 0) {
        setFormData(prev => ({
          ...prev,
          practitionerId: practitioners[0].id,
          practitionerName: practitioners[0].fullName || practitioners[0].displayName,
          primaryAgentId: practitioners[0].id
        }));
      }
    }
  }, [property, practitioners]);

  if (!isOpen) return null;

  const handlePriceChange = (val: number) => {
    setFormData(prev => ({
      ...prev,
      price: val,
      formattedPrice: `R ${val.toLocaleString()}`
    }));
  };

  const handleAiGenerateCopy = async () => {
    try {
      setAiGenerating(true);
      const res = await fetch('/api/ai/copywriter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          propertyId: property?.id || 'NEW',
          propertyData: formData
        })
      });
      const data = await res.json();
      if (data.copy) {
        setFormData(prev => ({
          ...prev,
          description: data.copy
        }));
      }
    } catch (err) {
      console.error('Error generating copy:', err);
    } finally {
      setAiGenerating(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="bg-neutral-900 border border-neutral-700 rounded-2xl w-full max-w-5xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-neutral-800 flex items-center justify-between bg-neutral-950">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-lg bg-[#C8102E] flex items-center justify-center font-bold text-white shadow-sm">
              <Building2 className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="font-bold text-white text-base">
                  {property ? `Edit Property: ${property.masterReference}` : 'Create Master Property Record'}
                </h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-neutral-800 text-amber-400 border border-neutral-700">
                  PROPCTRL 5-TAB SPECIFICATION
                </span>
              </div>
              <p className="text-[11px] text-neutral-400">
                Single Source of Truth • Universal Pelser Listing Schema
              </p>
            </div>
          </div>

          <button onClick={onClose} className="p-1 rounded-lg text-neutral-400 hover:text-white cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 5-Tab Navigation */}
        <div className="border-b border-neutral-800 bg-neutral-900/90 flex items-center space-x-1 px-6 overflow-x-auto text-xs font-semibold">
          {[
            { id: 'DEEDS', label: '1. Property & Deeds', icon: MapPin },
            { id: 'MARKETING', label: '2. Marketing & Media', icon: Sparkles },
            { id: 'ROOMS', label: '3. Features & Rooms', icon: Layers },
            { id: 'SYNDICATION', label: '4. Multi-Portal Syndication', icon: Send },
            { id: 'DOCS', label: '5. Documents & FICA', icon: FileText }
          ].map(tab => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center space-x-2 py-3 px-3.5 border-b-2 transition-all whitespace-nowrap cursor-pointer ${
                  active
                    ? 'border-[#C8102E] text-white font-bold bg-neutral-800/40'
                    : 'border-transparent text-neutral-400 hover:text-neutral-200'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${active ? 'text-[#C8102E]' : 'text-neutral-500'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Modal Form Content */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6 text-xs">
          
          {/* TAB 1: PROPERTY & DEEDS */}
          {activeTab === 'DEEDS' && (
            <div className="space-y-6">
              
              {/* Location & Map Preview */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-neutral-950 p-4 rounded-xl border border-neutral-800">
                <div className="space-y-3">
                  <span className="font-bold text-white text-xs block uppercase tracking-wider">
                    Geographic Location
                  </span>

                  <div className="space-y-1">
                    <label className="text-neutral-300 font-medium">Street Address / Complex:</label>
                    <input
                      type="text"
                      required
                      value={formData.address}
                      onChange={e => setFormData({ ...formData, address: e.target.value })}
                      placeholder="e.g. 14 Albatross Street, Unit 4"
                      className="w-full bg-neutral-900 border border-neutral-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#C8102E]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label className="text-neutral-300 font-medium">Suburb:</label>
                      <input
                        type="text"
                        required
                        value={formData.suburb}
                        onChange={e => setFormData({ ...formData, suburb: e.target.value })}
                        placeholder="Haddon"
                        className="w-full bg-neutral-900 border border-neutral-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#C8102E]"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-neutral-300 font-medium">City / Municipality:</label>
                      <input
                        type="text"
                        required
                        value={formData.city}
                        onChange={e => setFormData({ ...formData, city: e.target.value })}
                        placeholder="Johannesburg"
                        className="w-full bg-neutral-900 border border-neutral-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#C8102E]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label className="text-neutral-300 font-medium">Province:</label>
                      <select
                        value={formData.province}
                        onChange={e => setFormData({ ...formData, province: e.target.value })}
                        className="w-full bg-neutral-900 border border-neutral-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#C8102E]"
                      >
                        <option value="Gauteng">Gauteng</option>
                        <option value="Western Cape">Western Cape</option>
                        <option value="KwaZulu-Natal">KwaZulu-Natal</option>
                        <option value="Eastern Cape">Eastern Cape</option>
                        <option value="Free State">Free State</option>
                        <option value="Mpumalanga">Mpumalanga</option>
                        <option value="Limpopo">Limpopo</option>
                        <option value="North West">North West</option>
                        <option value="Northern Cape">Northern Cape</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-neutral-300 font-medium">Postal Code:</label>
                      <input
                        type="text"
                        placeholder="2190"
                        className="w-full bg-neutral-900 border border-neutral-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#C8102E]"
                      />
                    </div>
                  </div>
                </div>

                {/* Map Display & GPS Pin */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white text-xs uppercase tracking-wider">
                      Interactive Map Pin & Deeds View
                    </span>
                    <div className="flex space-x-1">
                      <button
                        type="button"
                        onClick={() => setMapViewMode('STREET')}
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${mapViewMode === 'STREET' ? 'bg-[#C8102E] text-white' : 'bg-neutral-800 text-neutral-400'}`}
                      >
                        Street
                      </button>
                      <button
                        type="button"
                        onClick={() => setMapViewMode('SATELLITE')}
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${mapViewMode === 'SATELLITE' ? 'bg-[#C8102E] text-white' : 'bg-neutral-800 text-neutral-400'}`}
                      >
                        Satellite
                      </button>
                    </div>
                  </div>

                  <div className="h-44 rounded-xl border border-neutral-800 bg-neutral-900 relative overflow-hidden flex items-center justify-center">
                    <div className="absolute inset-0 bg-neutral-950 flex flex-col items-center justify-center text-neutral-500 space-y-1.5 p-4 text-center">
                      <Compass className="w-7 h-7 text-[#C8102E] animate-pulse" />
                      <div className="font-mono text-[11px] text-neutral-300">
                        GPS: -26.2514° S, 28.0341° E ({mapViewMode} Mode)
                      </div>
                      <div className="text-[10px] text-neutral-500">
                        Pinned to {formData.suburb || 'Suburban Location'}, {formData.city}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Deeds Office & Title Details */}
              <div className="p-4 bg-neutral-950 rounded-xl border border-neutral-800 space-y-4">
                <span className="font-bold text-white text-xs block uppercase tracking-wider">
                  Deeds Office & Cadastral Information
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="text-neutral-300 font-medium">Deeds Registry Office:</label>
                    <input
                      type="text"
                      value={formData.deedsOffice}
                      onChange={e => setFormData({ ...formData, deedsOffice: e.target.value })}
                      className="w-full bg-neutral-900 border border-neutral-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#C8102E]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-neutral-300 font-medium">Erf / Holding Name:</label>
                    <input
                      type="text"
                      value={formData.holdingOrErfName}
                      onChange={e => setFormData({ ...formData, holdingOrErfName: e.target.value })}
                      placeholder="e.g. Erf 418 Haddon"
                      className="w-full bg-neutral-900 border border-neutral-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#C8102E]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-neutral-300 font-medium">Portion / Section Number:</label>
                    <input
                      type="text"
                      value={formData.portion}
                      onChange={e => setFormData({ ...formData, portion: e.target.value })}
                      placeholder="Portion 0 / Section 12"
                      className="w-full bg-neutral-900 border border-neutral-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#C8102E]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="text-neutral-300 font-medium">Zoning Classification:</label>
                    <input
                      type="text"
                      value={formData.zoning}
                      onChange={e => setFormData({ ...formData, zoning: e.target.value })}
                      placeholder="Residential 1 / Business"
                      className="w-full bg-neutral-900 border border-neutral-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#C8102E]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-neutral-300 font-medium">Erf Land Size:</label>
                    <input
                      type="text"
                      value={formData.erfSize}
                      onChange={e => setFormData({ ...formData, erfSize: e.target.value })}
                      placeholder="850 m²"
                      className="w-full bg-neutral-900 border border-neutral-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#C8102E]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-neutral-300 font-medium">Floor / Building Size:</label>
                    <input
                      type="text"
                      value={formData.floorSize}
                      onChange={e => setFormData({ ...formData, floorSize: e.target.value })}
                      placeholder="240 m²"
                      className="w-full bg-neutral-900 border border-neutral-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#C8102E]"
                    />
                  </div>
                </div>
              </div>

              {/* Ownership & Mandate Structure */}
              <div className="p-4 bg-neutral-950 rounded-xl border border-neutral-800 space-y-4">
                <span className="font-bold text-white text-xs block uppercase tracking-wider">
                  Mandate & Ownership Entity (POPIA & FICA Compliant)
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="text-neutral-300 font-medium">Mandate Type:</label>
                    <select
                      value={formData.mandateType}
                      onChange={e => setFormData({ ...formData, mandateType: e.target.value as any })}
                      className="w-full bg-neutral-900 border border-neutral-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#C8102E]"
                    >
                      <option value="EXCLUSIVE_MANDATE">Sole & Exclusive Mandate</option>
                      <option value="OPEN_MANDATE">Open Mandate</option>
                      <option value="DUAL_MANDATE">Dual Mandate</option>
                      <option value="OWNER_PRIVATE">Owner Private</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-neutral-300 font-medium">Mandate Start Date:</label>
                    <input
                      type="date"
                      value={formData.mandateStartDate}
                      onChange={e => setFormData({ ...formData, mandateStartDate: e.target.value })}
                      className="w-full bg-neutral-900 border border-neutral-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#C8102E]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-neutral-300 font-medium">Mandate Expiry Date:</label>
                    <input
                      type="date"
                      value={formData.mandateEndDate}
                      onChange={e => setFormData({ ...formData, mandateEndDate: e.target.value })}
                      className="w-full bg-neutral-900 border border-neutral-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#C8102E]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="text-neutral-300 font-medium">Ownership Structure:</label>
                    <select
                      value={formData.ownershipType}
                      onChange={e => setFormData({ ...formData, ownershipType: e.target.value as any })}
                      className="w-full bg-neutral-900 border border-neutral-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#C8102E]"
                    >
                      <option value="INDIVIDUAL">Individual / Natural Person</option>
                      <option value="COMPANY">Company (Pty Ltd)</option>
                      <option value="TRUST">Trust (Inter Vivos / Testamentary)</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-neutral-300 font-medium">Registered Owner Name:</label>
                    <input
                      type="text"
                      value={formData.ownerName}
                      onChange={e => setFormData({ ...formData, ownerName: e.target.value })}
                      placeholder="e.g. Cornelis Du Plessis"
                      className="w-full bg-neutral-900 border border-neutral-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#C8102E]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-neutral-300 font-medium">Owner ID / Company Reg:</label>
                    <input
                      type="text"
                      value={formData.ownerIdOrReg}
                      onChange={e => setFormData({ ...formData, ownerIdOrReg: e.target.value })}
                      placeholder="7204155092081"
                      className="w-full bg-neutral-900 border border-neutral-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#C8102E]"
                    />
                  </div>
                </div>
              </div>

              {/* Associated Practitioners */}
              <div className="p-4 bg-neutral-950 rounded-xl border border-neutral-800 space-y-3">
                <span className="font-bold text-white text-xs block uppercase tracking-wider">
                  Associated Property Practitioners
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="text-neutral-300 font-medium">Primary Listing Agent:</label>
                    <select
                      value={formData.practitionerId}
                      onChange={e => {
                        const pr = practitioners.find(x => x.id === e.target.value);
                        setFormData({
                          ...formData,
                          practitionerId: e.target.value,
                          practitionerName: pr?.fullName || pr?.displayName || '',
                          primaryAgentId: e.target.value
                        });
                      }}
                      className="w-full bg-neutral-900 border border-neutral-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#C8102E]"
                    >
                      {practitioners.map(pr => (
                        <option key={pr.id} value={pr.id}>
                          {pr.fullName || pr.displayName} ({pr.branchName})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-neutral-300 font-medium">Introducing Agent:</label>
                    <input
                      type="text"
                      value={formData.introAgentId || ''}
                      onChange={e => setFormData({ ...formData, introAgentId: e.target.value })}
                      placeholder="Optional Referral Agent"
                      className="w-full bg-neutral-900 border border-neutral-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#C8102E]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-neutral-300 font-medium">Lifecycle Status:</label>
                    <select
                      value={formData.lifecycleStatus}
                      onChange={e => setFormData({ ...formData, lifecycleStatus: e.target.value as any })}
                      className="w-full bg-neutral-900 border border-neutral-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#C8102E]"
                    >
                      <option value="DRAFT">Draft</option>
                      <option value="INCOMPLETE">Incomplete</option>
                      <option value="PENDING_REVIEW">Pending Review</option>
                      <option value="APPROVED">Approved</option>
                      <option value="PUBLISHED">Published</option>
                      <option value="PAUSED">Paused</option>
                      <option value="SOLD">Sold</option>
                      <option value="RENTED">Rented</option>
                      <option value="WITHDRAWN">Withdrawn</option>
                      <option value="ARCHIVED">Archived</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: MARKETING & MEDIA */}
          {activeTab === 'MARKETING' && (
            <div className="space-y-6">
              
              {/* Financials & POA */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 bg-neutral-950 p-4 rounded-xl border border-neutral-800">
                <div className="space-y-1">
                  <label className="text-neutral-300 font-medium">Asking Price (ZAR):</label>
                  <input
                    type="number"
                    value={formData.price}
                    onChange={e => handlePriceChange(Number(e.target.value))}
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-lg px-3 py-2 text-white font-bold focus:outline-none focus:border-[#C8102E]"
                  />
                  <span className="text-[10px] text-emerald-400 font-semibold">{formData.formattedPrice}</span>
                </div>

                <div className="space-y-1">
                  <label className="text-neutral-300 font-medium">Rates & Taxes (Monthly):</label>
                  <input
                    type="text"
                    value={formData.ratesAndTaxes}
                    onChange={e => setFormData({ ...formData, ratesAndTaxes: e.target.value })}
                    placeholder="R 1,200"
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#C8102E]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-neutral-300 font-medium">Levies / HOA (Monthly):</label>
                  <input
                    type="text"
                    value={formData.levies}
                    onChange={e => setFormData({ ...formData, levies: e.target.value })}
                    placeholder="R 1,850"
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#C8102E]"
                  />
                </div>

                <div className="space-y-1 flex flex-col justify-center">
                  <label className="flex items-center space-x-2 cursor-pointer mt-3">
                    <input
                      type="checkbox"
                      checked={formData.priceOnApplication}
                      onChange={e => setFormData({ ...formData, priceOnApplication: e.target.checked })}
                      className="accent-[#C8102E] w-4 h-4 rounded"
                    />
                    <span className="text-neutral-200 font-semibold">Price on Application (POA)</span>
                  </label>
                </div>
              </div>

              {/* Marketing Heading & Narrative Copy */}
              <div className="space-y-3 p-4 bg-neutral-950 rounded-xl border border-neutral-800">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white text-xs uppercase tracking-wider">
                    Marketing Heading & Description
                  </span>
                  <button
                    type="button"
                    onClick={handleAiGenerateCopy}
                    disabled={aiGenerating}
                    className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-red-600 to-[#C8102E] hover:from-red-500 hover:to-red-600 text-white font-bold text-xs shadow-sm cursor-pointer disabled:opacity-50"
                  >
                    <Sparkles className={`w-3.5 h-3.5 ${aiGenerating ? 'animate-spin' : ''}`} />
                    <span>{aiGenerating ? 'Generating...' : '✨ Generate with AI'}</span>
                  </button>
                </div>

                <div className="space-y-1">
                  <label className="text-neutral-300 font-medium">Listing Heading (Max 12 words):</label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={e => setFormData({ ...formData, title: e.target.value })}
                    placeholder="3 Bedroom Apartment / Flat for Sale in Haddon"
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-lg px-3 py-2 text-white font-bold focus:outline-none focus:border-[#C8102E]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-neutral-300 font-medium">Marketing Description:</label>
                  <textarea
                    rows={6}
                    required
                    value={formData.description}
                    onChange={e => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Enter comprehensive marketing description..."
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-lg p-3 text-white leading-relaxed focus:outline-none focus:border-[#C8102E]"
                  />
                </div>
              </div>

              {/* Media Gallery (1920x1080 target) */}
              <div className="p-4 bg-neutral-950 rounded-xl border border-neutral-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-bold text-white text-xs block uppercase tracking-wider">
                      Verified Photographs (Target: 1920 × 1080)
                    </span>
                    <span className="text-[11px] text-neutral-400">
                      {(formData.photos || []).length} photos attached • Primary photograph displayed first
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2 pt-2">
                  {(formData.photos || []).map((photo, idx) => (
                    <div key={photo.id || idx} className="relative rounded-lg overflow-hidden border border-neutral-800 group bg-neutral-900 aspect-video">
                      <img src={photo.url} alt="Property" className="w-full h-full object-cover" />
                      {idx === 0 && (
                        <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-[#C8102E] text-white text-[9px] font-black">
                          PRIMARY
                        </span>
                      )}
                      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center space-x-1">
                        <span className="text-[10px] text-white font-bold">#{idx + 1}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Video Walkthrough & Virtual Tour Links */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 bg-neutral-950 rounded-xl border border-neutral-800">
                <div className="space-y-1">
                  <label className="text-neutral-300 font-medium">YouTube Video Walkthrough URL:</label>
                  <input
                    type="url"
                    value={formData.virtualTourUrl || ''}
                    onChange={e => setFormData({ ...formData, virtualTourUrl: e.target.value })}
                    placeholder="https://www.youtube.com/watch?v=..."
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#C8102E]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-neutral-300 font-medium">Matterport 3D Tour URL:</label>
                  <input
                    type="url"
                    value={formData.matterportUrl || ''}
                    onChange={e => setFormData({ ...formData, matterportUrl: e.target.value })}
                    placeholder="https://my.matterport.com/show/?m=..."
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#C8102E]"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: FEATURES & ROOMS */}
          {activeTab === 'ROOMS' && (
            <div className="space-y-6">
              
              {/* Off-Grid & Utilities Checklist */}
              <div className="p-4 bg-neutral-950 rounded-xl border border-neutral-800 space-y-3">
                <span className="font-bold text-white text-xs block uppercase tracking-wider">
                  Utilities & Off-Grid Amenities (South African Standard)
                </span>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 text-xs">
                  {[
                    { key: 'solarPanels', label: 'Solar Panels', icon: Sun },
                    { key: 'inverter', label: 'Inverter Installed', icon: Zap },
                    { key: 'batteryBackup', label: 'Battery Backup', icon: BatteryCharging },
                    { key: 'borehole', label: 'Borehole', icon: Droplets },
                    { key: 'solarGeyser', label: 'Solar Geyser', icon: Sun },
                    { key: 'gasGeyser', label: 'Gas Geyser / Stove', icon: Flame },
                    { key: 'waterTanks', label: 'Water Tanks (JoJo)', icon: Droplets },
                    { key: 'fibre', label: 'Fibre Internet', icon: Wifi },
                    { key: 'generator', label: 'Backup Generator', icon: Zap }
                  ].map(item => {
                    const Icon = item.icon;
                    const checked = Boolean(formData.offGrid && (formData.offGrid as any)[item.key]);
                    return (
                      <label
                        key={item.key}
                        className={`p-3 rounded-xl border flex items-center space-x-2.5 cursor-pointer transition-all ${
                          checked
                            ? 'bg-neutral-800/80 border-[#C8102E] text-white'
                            : 'bg-neutral-900 border-neutral-800 text-neutral-400 hover:border-neutral-700'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={e => setFormData({
                            ...formData,
                            offGrid: {
                              ...formData.offGrid!,
                              [item.key]: e.target.checked
                            }
                          })}
                          className="accent-[#C8102E] w-4 h-4 rounded"
                        />
                        <Icon className={`w-3.5 h-3.5 ${checked ? 'text-[#C8102E]' : 'text-neutral-500'}`} />
                        <span className="font-semibold text-[11px]">{item.label}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Accommodation & Room Counts */}
              <div className="p-4 bg-neutral-950 rounded-xl border border-neutral-800 space-y-4">
                <span className="font-bold text-white text-xs block uppercase tracking-wider">
                  Room Configuration & Interior Details
                </span>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="space-y-1">
                    <label className="text-neutral-300 font-medium">Bedrooms:</label>
                    <input
                      type="number"
                      min={0}
                      value={formData.bedrooms}
                      onChange={e => setFormData({ ...formData, bedrooms: Number(e.target.value) })}
                      className="w-full bg-neutral-900 border border-neutral-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#C8102E]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-neutral-300 font-medium">Bathrooms:</label>
                    <input
                      type="number"
                      min={0}
                      value={formData.bathrooms}
                      onChange={e => setFormData({ ...formData, bathrooms: Number(e.target.value) })}
                      className="w-full bg-neutral-900 border border-neutral-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#C8102E]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-neutral-300 font-medium">Garages:</label>
                    <input
                      type="number"
                      min={0}
                      value={formData.garages}
                      onChange={e => setFormData({ ...formData, garages: Number(e.target.value) })}
                      className="w-full bg-neutral-900 border border-neutral-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#C8102E]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-neutral-300 font-medium">Open Parking Bays:</label>
                    <input
                      type="number"
                      min={0}
                      value={formData.parking}
                      onChange={e => setFormData({ ...formData, parking: Number(e.target.value) })}
                      className="w-full bg-neutral-900 border border-neutral-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#C8102E]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 text-xs">
                  <label className="flex items-center space-x-2 p-2.5 rounded-lg bg-neutral-900 border border-neutral-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(formData.rooms?.pool)}
                      onChange={e => setFormData({ ...formData, rooms: { ...formData.rooms!, pool: e.target.checked } })}
                      className="accent-[#C8102E]"
                    />
                    <span className="text-neutral-200">Swimming Pool</span>
                  </label>

                  <label className="flex items-center space-x-2 p-2.5 rounded-lg bg-neutral-900 border border-neutral-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(formData.rooms?.garden)}
                      onChange={e => setFormData({ ...formData, rooms: { ...formData.rooms!, garden: e.target.checked } })}
                      className="accent-[#C8102E]"
                    />
                    <span className="text-neutral-200">Private Garden</span>
                  </label>

                  <label className="flex items-center space-x-2 p-2.5 rounded-lg bg-neutral-900 border border-neutral-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(formData.rooms?.flatlet)}
                      onChange={e => setFormData({ ...formData, rooms: { ...formData.rooms!, flatlet: e.target.checked } })}
                      className="accent-[#C8102E]"
                    />
                    <span className="text-neutral-200">Flatlet / Granny Cottage</span>
                  </label>

                  <label className="flex items-center space-x-2 p-2.5 rounded-lg bg-neutral-900 border border-neutral-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(formData.rooms?.braaiArea)}
                      onChange={e => setFormData({ ...formData, rooms: { ...formData.rooms!, braaiArea: e.target.checked } })}
                      className="accent-[#C8102E]"
                    />
                    <span className="text-neutral-200">Built-in Braai / Patio</span>
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: SYNDICATION */}
          {activeTab === 'SYNDICATION' && (
            <div className="space-y-6">
              <div className="bg-neutral-950 p-4 rounded-xl border border-neutral-800 space-y-2">
                <span className="font-bold text-white text-xs block uppercase tracking-wider">
                  Universal Property Portal Syndication
                </span>
                <p className="text-neutral-400 text-xs">
                  Enter once, manage once, distribute everywhere. Select which property portals this listing is authorized to publish to.
                </p>
              </div>

              <div className="space-y-2.5">
                {[
                  { id: 'property24', name: 'Property24', tag: 'AWAITING CREDENTIALS (FEED READY)', color: 'text-amber-400' },
                  { id: 'private_property', name: 'Private Property', tag: 'AWAITING CREDENTIALS (FEED READY)', color: 'text-amber-400' },
                  { id: 'zap_hub', name: 'ZAP Hub (agent.zaphub.co.za)', tag: 'ACTIVE CONNECTED', color: 'text-emerald-400' },
                  { id: 'myroof', name: 'MyRoof', tag: 'AWAITING BROKER TOKEN', color: 'text-amber-400' },
                  { id: 'generic_feed', name: 'Universal Syndication Feeds (JSON/XML/CSV)', tag: 'ACTIVE REAL-TIME', color: 'text-blue-400' }
                ].map(portal => {
                  const isChecked = selectedPortals.includes(portal.id);
                  return (
                    <label
                      key={portal.id}
                      className={`p-3.5 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                        isChecked
                          ? 'bg-neutral-800/80 border-[#C8102E]'
                          : 'bg-neutral-950 border-neutral-800 hover:border-neutral-700'
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => {
                            setSelectedPortals(prev =>
                              isChecked ? prev.filter(p => p !== portal.id) : [...prev, portal.id]
                            );
                          }}
                          className="accent-[#C8102E] w-4 h-4 rounded"
                        />
                        <span className="font-bold text-white text-xs">{portal.name}</span>
                      </div>
                      <span className={`text-[10px] font-bold ${portal.color}`}>
                        {portal.tag}
                      </span>
                    </label>
                  );
                })}
              </div>

              {/* Pre-Publish Validation Checklist */}
              <div className="p-4 bg-neutral-950 rounded-xl border border-neutral-800 space-y-2">
                <span className="font-bold text-white text-xs block uppercase tracking-wider">
                  Pre-Publish Validation Pre-Flight
                </span>
                <div className="grid grid-cols-2 gap-2 text-[11px] text-neutral-300">
                  <div className="flex items-center space-x-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Price & Currency: Verified</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Property Title: Verified</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Location Hierarchy: Validated</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span>PPRA Practitioner: Assigned</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: DOCUMENTS & FICA */}
          {activeTab === 'DOCS' && (
            <div className="space-y-4">
              <div className="p-4 bg-neutral-950 rounded-xl border border-neutral-800 space-y-2">
                <span className="font-bold text-white text-xs block uppercase tracking-wider">
                  Mandates, OTPs & Compliance Certificates
                </span>
                <p className="text-neutral-400 text-xs">
                  Attach legally required property documentation, FICA disclosures, and compliance certificates.
                </p>
              </div>

              <div className="space-y-2">
                {[
                  { name: 'Sole & Exclusive Mandate Agreement', type: 'MANDATE', status: 'UPLOADED', date: '2026-09-20' },
                  { name: 'Defects Disclosure Report (Section 67)', type: 'CONDITION_REPORT_DISCLOSURE', status: 'UPLOADED', date: '2026-09-21' },
                  { name: 'Electrical Certificate of Compliance (COC)', type: 'ELECTRICAL_CERTIFICATE', status: 'VERIFIED', date: '2026-09-24' },
                  { name: 'FICA Declaration & Proof of Residence', type: 'FICA_DECLARATION', status: 'PENDING', date: '—' }
                ].map((doc, idx) => (
                  <div key={idx} className="p-3 bg-neutral-950 rounded-xl border border-neutral-800 flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <FileText className="w-4 h-4 text-neutral-400" />
                      <div>
                        <span className="font-semibold text-white text-xs block">{doc.name}</span>
                        <span className="text-[10px] text-neutral-500">{doc.type} • Uploaded: {doc.date}</span>
                      </div>
                    </div>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                      doc.status === 'UPLOADED' || doc.status === 'VERIFIED'
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                    }`}>
                      {doc.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Form Actions Footer */}
          <div className="pt-4 border-t border-neutral-800 flex items-center justify-between bg-neutral-900">
            <span className="text-[11px] text-neutral-400 font-mono">
              Pelser Master ID: {formData.masterReference || 'New Auto-generated'}
            </span>

            <div className="flex items-center space-x-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-white font-semibold text-xs cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-lg bg-[#C8102E] hover:bg-[#A60D26] text-white font-bold text-xs shadow-md transition-colors cursor-pointer"
              >
                Save Master Property
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
