// src/types/index.ts

export type UserRole = 
  | 'PLATFORM_OWNER' 
  | 'PLATFORM_ADMIN' 
  | 'BRANCH_ADMIN' 
  | 'SENIOR_PROPERTY_PRACTITIONER' 
  | 'PROPERTY_PRACTITIONER' 
  | 'EXTERNAL_PARTNER' 
  | 'ELVINCHI_SUPER_ADMIN' 
  | 'PELSER_ADMIN' 
  | 'BRANCH_MANAGER' 
  | 'PRACTITIONER';

export interface Practitioner {
  id: string; // "PRAC-a475626"
  sourceId: string; // "a475626"
  sourceSystem: string; // "Pelser Real Estate"
  sourceUrl: string;
  profileUrl: string;
  firstName: string;
  lastName: string;
  fullName: string;
  displayName: string;
  jobTitle: string;
  position: string;
  branchId: string;
  branchName: string;
  province: string;
  bio: string;
  specialisation: string;
  phone: string;
  mobile: string;
  whatsapp: string;
  email: string;
  photoUrl: string;
  listingCount: number;
  activeListingCount: number;
  status: 'ACTIVE' | 'VERIFIED' | 'PARTIAL';
  propertyUrls?: string[];
  discoveryTimestamp: string;
  lastSyncedAt: string;
}

export interface PropertyPhoto {
  id: string;
  url: string;
  order: number;
  sourceUrl: string;
  caption?: string;
  verified?: boolean;
  verificationSource?: string;
  verificationTimestamp?: string;
  approvalStatus?: 'APPROVED' | 'REJECTED' | 'PENDING';
  manualDecisionBy?: string;
  manualDecisionAt?: string;
  rejectionReason?: string;
}

export interface MediaVerificationInfo {
  verified: boolean;
  sourceUrl: string;
  verifiedPhotosCount: number;
  removedCorruptCount: number;
  matchConfidence: number;
  notes?: string;
}

export interface PropertyVideo {
  id: string;
  url: string;
  platform: 'YouTube' | 'Vimeo' | 'Matterport' | 'Prop24';
  embedUrl: string;
  title?: string;
}

export interface Property {
  id: string; // ELV-117659888
  masterReference: string; // ELV-117659888
  sourceSystem: string; // Pelser Real Estate
  sourceId: string; // PEL-117659888
  pelserRef?: string;
  sourceUrl: string;
  practitionerId: string;
  practitionerName: string;
  branchId: string;
  branchName: string;
  companyId: string;
  companyName: string;
  title: string;
  description: string;
  price: number;
  formattedPrice: string;
  propertyType: string;
  province: string;
  city: string;
  suburb: string;
  address: string;
  bedrooms: number;
  bathrooms: number;
  garages: number;
  parking: number;
  erfSize: string;
  floorSize: string;
  ratesAndTaxes: string;
  levies: string;
  features: string[];
  security: string[];
  status: 'ACTIVE' | 'INACTIVE' | 'UNDER_OFFER' | 'SOLD';
  lifecycleStatus?: 'DRAFT' | 'INCOMPLETE' | 'PENDING_REVIEW' | 'APPROVED' | 'PUBLISHED' | 'PAUSED' | 'SOLD' | 'RENTED' | 'WITHDRAWN' | 'ARCHIVED';
  listingStatus: 'For Sale' | 'To Rent';
  mandateType?: 'EXCLUSIVE_MANDATE' | 'OPEN_MANDATE' | 'DUAL_MANDATE' | 'OWNER_PRIVATE';
  mandateStartDate?: string;
  mandateEndDate?: string;
  priceOnApplication?: boolean;
  deedsOffice?: string;
  holdingOrErfName?: string;
  holdingNumber?: string;
  portion?: string;
  zoning?: string;
  ownershipType?: 'INDIVIDUAL' | 'COMPANY' | 'TRUST';
  ownerName?: string;
  ownerContact?: string;
  ownerEmail?: string;
  ownerIdOrReg?: string;
  primaryAgentId?: string;
  introAgentId?: string;
  associatedAgentId?: string;
  matterportUrl?: string;
  virtualTourUrl?: string;
  offGrid?: {
    solarPanels: boolean;
    inverter: boolean;
    batteryBackup: boolean;
    borehole: boolean;
    solarGeyser: boolean;
    gasGeyser: boolean;
    waterTanks: boolean;
    fibre: boolean;
    generator: boolean;
  };
  rooms?: {
    bedroomsDetail?: Array<{ id: string; name: string; enSuite: boolean; bic: boolean; flooring?: string }>;
    bathroomsDetail?: Array<{ id: string; name: string; hasBath: boolean; hasShower: boolean; isGuestToilet: boolean }>;
    kitchenFeatures?: string[];
    studiesCount?: number;
    pool?: boolean;
    garden?: boolean;
    flatlet?: boolean;
    braaiArea?: boolean;
  };
  zapStatus: 'NOT_SYNCED' | 'DRAFT_CREATED' | 'SYNCED';
  zapDraftId?: string;
  verificationStatus?: 'VERIFIED_SOURCE' | 'PENDING_SOURCE_RETRY' | 'REJECTED';
  mediaVerification?: MediaVerificationInfo;
  photos: PropertyPhoto[];
  videos: PropertyVideo[];
  mediaCount: {
    photosDiscovered: number;
    photosProcessed: number;
    photosFailed: number;
    videosDiscovered: number;
    videosProcessed: number;
    videosFailed: number;
  };
  createdAt: string;
  updatedAt: string;
  lastSyncedAt: string;
}

// ==========================================
// PELSER ONE CRM, DEALS, DOCUMENTS & VALUATIONS
// ==========================================

export type LeadStage = 
  | 'NEW' 
  | 'CONTACTED' 
  | 'QUALIFIED' 
  | 'VIEWING' 
  | 'OFFER' 
  | 'NEGOTIATION' 
  | 'CONVERTED' 
  | 'LOST';

export interface Lead {
  id: string;
  name: string;
  email: string;
  phone: string;
  source: 'WEBSITE' | 'WHATSAPP' | 'PROPERTY24' | 'PRIVATE_PROPERTY' | 'REFERRAL' | 'WALK_IN' | 'OTHER';
  interestedPropertyId?: string;
  interestedPropertyTitle?: string;
  budget?: number;
  formattedBudget?: string;
  preferredArea?: string;
  propertyType?: string;
  bedrooms?: number;
  notes: string;
  assignedPractitionerId: string;
  assignedPractitionerName: string;
  status: LeadStage;
  followUpDate?: string;
  createdAt: string;
  updatedAt: string;
}

export type ClientType = 'BUYER' | 'SELLER' | 'LANDLORD' | 'TENANT' | 'PROSPECT' | 'OWNER';

export interface Client {
  id: string;
  name: string;
  type: ClientType;
  email: string;
  phone: string;
  idOrRegistrationNumber?: string;
  address?: string;
  propertiesCount: number;
  assignedPractitionerId: string;
  assignedPractitionerName: string;
  notes?: string;
  createdAt: string;
}

export type DealStage = 
  | 'OFFER_RECEIVED' 
  | 'UNDER_REVIEW' 
  | 'ACCEPTED' 
  | 'SUSPENSIVE_CONDITIONS' 
  | 'FINANCE_APPROVED' 
  | 'CONVEYANCING' 
  | 'REGISTRATION' 
  | 'COMPLETED' 
  | 'CANCELLED';

export interface Deal {
  id: string;
  dealReference: string;
  propertyId: string;
  propertyTitle: string;
  sellerId?: string;
  sellerName: string;
  buyerId?: string;
  buyerName: string;
  practitionerId: string;
  practitionerName: string;
  purchasePrice: number;
  formattedPrice: string;
  commissionAmount: number;
  commissionPercentage: number;
  stage: DealStage;
  suspensiveConditionDate?: string;
  estimatedRegistrationDate?: string;
  conveyancerName?: string;
  conveyancerContact?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export type DocumentType = 
  | 'MANDATE' 
  | 'OFFER_TO_PURCHASE' 
  | 'CONDITION_REPORT_DISCLOSURE' 
  | 'FICA_DECLARATION' 
  | 'TITLE_DEED' 
  | 'RATES_CLEARANCE' 
  | 'ELECTRICAL_CERTIFICATE' 
  | 'GAS_CERTIFICATE' 
  | 'BEETLE_CERTIFICATE' 
  | 'INVOICE' 
  | 'OTHER';

export interface PropertyDocument {
  id: string;
  propertyId: string;
  propertyTitle: string;
  documentType: DocumentType;
  title: string;
  fileName: string;
  fileSize: string;
  uploadedBy: string;
  uploadedAt: string;
  accessPermission: 'PUBLIC' | 'PRACTITIONER_ONLY' | 'ADMIN_ONLY';
  version: number;
  url: string;
}

export interface ValuationRequest {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  propertyAddress: string;
  suburb: string;
  city: string;
  province: string;
  propertyType: string;
  bedrooms: number;
  bathrooms: number;
  condition: 'Excellent' | 'Good' | 'Needs TLC';
  features: string[];
  notes?: string;
  status: 'NEW' | 'IN_REVIEW' | 'COMPLETED';
  indicativeLow?: number;
  indicativeHigh?: number;
  confidenceScore?: number;
  assignedPractitionerId?: string;
  assignedPractitionerName?: string;
  requestedAt: string;
}

export interface TransferDutyBracket {
  min: number;
  max: number | null;
  baseTax: number;
  rate: number;
  description: string;
}

export interface MediaVerificationAuditItem {
  id: string;
  title: string;
  practitionerName: string;
  sourceUrl: string;
  previousPhotos: number;
  verifiedPhotos: number;
  removedCount: number;
  status: string;
}

export interface MediaVerificationAuditReport {
  timestamp: string;
  totalProperties: number;
  totalPhotosBefore: number;
  totalPhotosAfter: number;
  removedCorruptPhotos: number;
  removedAgentHeadshots: number;
  removedCarAds: number;
  removedCrossListingDuplicates: number;
  crossPropertyDuplicatesRemaining: number;
  cleanedProperties: MediaVerificationAuditItem[];
}

export interface ZapDraft {
  id: string;
  draftReference: string; // ZAP-DRAFT-XXXXX
  masterPropertyId: string;
  pelserSourceId: string;
  practitionerName: string;
  title: string;
  price: number;
  formattedPrice: string;
  suburb: string;
  city: string;
  status: 'DRAFT_PENDING' | 'READY_FOR_REVIEW' | 'SYNCED';
  syncedPhotosCount: number;
  syncedVideosCount: number;
  targetPortalUrl: string;
  createdAt: string;
  lastModifiedAt: string;
}

export interface SyncSchedule {
  id: string;
  targetType: 'PRACTITIONER' | 'BRANCH' | 'ALL_PORTFOLIO';
  targetId?: string;
  targetName: string;
  frequency: 'DAILY' | 'WEEKLY';
  timeOfDay: string; // "02:00 SAST"
  dayOfWeek?: string;
  status: 'ACTIVE' | 'PAUSED';
  syncRules: {
    priceTracking: boolean;
    mediaRefresh: boolean;
    statusVerification: boolean;
    autoPushZapDrafts: boolean;
  };
  lastRunAt?: string;
  lastRunResult?: string;
  nextRunAt: string;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  user: string;
  role: string;
  action: string;
  source: string;
  destination: string;
  property?: string;
  result: string;
  details?: string;
}

export interface BranchDiscoveryItem {
  branchName: string;
  province: string;
  practitionersCount: number;
  propertiesCount: number;
  sourceUrl: string;
}

export interface PerPractitionerVerification {
  id: string;
  name: string;
  sourceId: string;
  branch: string;
  province: string;
  properties: number;
  photos: number;
  videos: number;
  status: 'Verified' | 'Partial' | 'Failed';
  profileUrl: string;
  completeness: {
    profile: string;
    contact: string;
    branch: string;
    properties: string;
    propertyDetails: string;
    photos: string;
    videos: string;
    overall: string;
  };
  missingFields: string[];
  reason: string;
  recommendedAction: string;
}

export interface DiscoveryReport {
  reportTitle: string;
  generatedAt: string;
  executionTimestampSAST: string;
  sourceAgency: {
    name: string;
    directoryUrl: string;
    clientRef: string;
  };
  technologyLayer: {
    owner: string;
    destination: string;
  };
  practitionerMetrics: {
    practitionersDiscovered: number;
    practitionersProcessed: number;
    newPractitioners: number;
    existingPractitionersUpdated: number;
    duplicatesPrevented: number;
    failedPractitioners: number;
    activePractitionersWithListings: number;
    inactivePractitionersZeroListings: number;
  };
  propertyMetrics: {
    propertiesDiscovered: number;
    uniquePropertiesDiscovered: number;
    propertiesProcessed: number;
    newProperties: number;
    existingPropertiesUpdated: number;
    duplicatesPrevented: number;
    failedProperties: number;
  };
  mediaMetrics: {
    photosDiscovered: number;
    photosProcessed: number;
    photosFailed: number;
    videosDiscovered: number;
    videosProcessed: number;
    videosFailed: number;
  };
  branchBreakdown: BranchDiscoveryItem[];
  perPractitionerReport: PerPractitionerVerification[];
  partialPractitioners: PerPractitionerVerification[];
}

// ==========================================
// UNIVERSAL PROPERTY DISTRIBUTION ENGINE TYPES
// ==========================================

export type PortalId = 'zap_hub' | 'property24' | 'myroof' | 'generic_feed' | string;

export type ConnectorStatus = 
  | 'CONNECTED' 
  | 'NOT_CONNECTED' 
  | 'AWAITING_CREDENTIALS' 
  | 'APPROVAL_PENDING' 
  | 'DISABLED';

export type DistributionPublicationStatus = 
  | 'NOT_CONNECTED'
  | 'READY'
  | 'VALIDATION_FAILED'
  | 'PENDING'
  | 'PUBLISHING'
  | 'PUBLISHED'
  | 'UPDATE_REQUIRED'
  | 'SYNCING'
  | 'FAILED'
  | 'UNPUBLISHED'
  | 'ARCHIVED';

export interface ConnectorCapabilities {
  supportsCreate: boolean;
  supportsUpdate: boolean;
  supportsDelete: boolean;
  supportsUnpublish: boolean;
  supportsPhotos: boolean;
  maxPhotos?: number;
  supportsVideos: boolean;
  maxVideos?: number;
  supportsDocuments: boolean;
  supportsFloorPlans: boolean;
  supportsVirtualTours: boolean;
  supportsAgentProfiles: boolean;
  supportsAvailability: boolean;
  supportsStatusChecking: boolean;
  supportsWebhooks: boolean;
  supportsFeeds: boolean;
}

export interface ConnectorConfig {
  id: PortalId;
  name: string;
  tagline: string;
  category: 'PORTAL' | 'SYNDICATION_FEED' | 'SOCIAL' | 'CUSTOM';
  status: ConnectorStatus;
  connectionState: 'ACTIVE' | 'REQUIRES_SETUP' | 'PENDING_APPROVAL' | 'PAUSED';
  authType: 'API_KEY' | 'OAUTH' | 'FTP_SFTP' | 'XML_FEED' | 'PARTNER_TOKEN' | 'MANUAL_APPROVAL';
  endpointUrl?: string;
  accountRef?: string;
  feedUrl?: string;
  credentialsMasked?: {
    apiKeySet: boolean;
    secretSet: boolean;
    partnerIdSet: boolean;
  };
  capabilities: ConnectorCapabilities;
  requirements: {
    prerequisites: string[];
    requiredFields: string[];
    supportedMedia: string[];
    technicalDocsUrl?: string;
    approvalProcessNotes: string;
  };
  propertiesCount: number;
  lastSyncAt?: string;
  lastConnectionTestAt?: string;
  lastConnectionTestResult?: 'SUCCESS' | 'FAILED' | 'NOT_TESTED';
  lastError?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PropertyDistributionRecord {
  id: string; // DIST-masterId-portalId
  masterPropertyId: string;
  sourceReference: string;
  portalId: PortalId;
  portalName: string;
  status: DistributionPublicationStatus;
  destinationPropertyId?: string; // Real ID returned by the platform, NEVER fake
  destinationUrl?: string;
  lastSyncAt?: string;
  lastValidationErrors?: string[];
  publishedAt?: string;
  unpublishedAt?: string;
  syncedPhotosCount: number;
  syncedVideosCount: number;
  lastResponse?: {
    code: number;
    message: string;
    timestamp: string;
  };
}

export interface DistributionHistoryLog {
  id: string;
  timestamp: string;
  propertyId: string;
  propertyTitle: string;
  portalId: PortalId;
  portalName: string;
  user: string;
  action: 'CLONE' | 'PUBLISH' | 'UPDATE' | 'UNPUBLISH' | 'ARCHIVE' | 'VALIDATE' | 'TEST_CONNECTION';
  previousStatus?: DistributionPublicationStatus;
  newStatus: DistributionPublicationStatus;
  result: 'SUCCESS' | 'FAILED' | 'BLOCKED';
  destinationId?: string;
  message: string;
  details?: string;
}

export interface DistributionValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
  portalId: PortalId;
  portalName: string;
}
