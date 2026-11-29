// src/connectors/types.ts
/**
 * Universal Property Distribution Engine — Connector Architecture
 * 
 * Standard interface for all destination property portals (ZAP Hub, Property24,
 * MyRoof, and future syndication platforms).
 * 
 * The Pelser Real Estate master database remains the single source of truth.
 * All portal-specific authentications, validations, field mappings, uploads,
 * media handling, and updates are encapsulated within individual connector implementations.
 */

import { 
  Property, 
  PropertyPhoto, 
  PropertyVideo, 
  PortalId, 
  ConnectorStatus,
  ConnectorConfig, 
  ConnectorCapabilities, 
  DistributionPublicationStatus, 
  DistributionValidationResult 
} from '../types/index.ts';

export interface ConnectorRequirements {
  prerequisites: string[];
  requiredFields: string[];
  supportedMedia: string[];
  technicalDocsUrl?: string;
  approvalProcessNotes: string;
}

export interface PropertyPortalConnector {
  /** Unique identifier of the destination platform (e.g. 'zap_hub', 'property24', 'myroof') */
  id: PortalId;

  /** Display name of the destination platform */
  name: string;

  /** Current connection & authorization status of the portal (e.g. 'CONNECTED', 'AWAITING_CREDENTIALS') */
  status: ConnectorStatus;

  /** Declared capabilities matrix (supported media, limits, CRUD operations, feeds) */
  capabilities: ConnectorCapabilities;

  /** Platform requirements specification (prerequisites, required schema fields, media constraints) */
  requirements: ConnectorRequirements;

  /** Complete configuration object containing account credentials state and endpoint URLs */
  config: ConnectorConfig;

  // =========================================================================
  // 1. AUTHENTICATION & CONNECTION LIFECYCLE
  // =========================================================================

  /**
   * Authenticates with destination portal using provided credentials (API key, OAuth token, etc.)
   */
  authenticate(credentials?: any): Promise<{ success: boolean; message: string }>;

  /**
   * Performs an active health check / ping against destination endpoint
   */
  testConnection(): Promise<{ success: boolean; latencyMs?: number; message: string; details?: any }>;

  // =========================================================================
  // 2. PRE-FLIGHT VALIDATION & SCHEMA MAPPING
  // =========================================================================

  /**
   * Validates master Pelser property against the portal's specific requirements
   * (e.g. mandatory geo-tree, pricing limits, PPRA agent accreditation, photo minimums).
   */
  validateProperty(property: Property): DistributionValidationResult;
  validate?(property: Property): DistributionValidationResult;

  /**
   * Maps universal Pelser property schema to the portal's native payload format (JSON/XML/REST).
   */
  mapProperty(property: Property): any;
  map?(property: Property): any;

  // =========================================================================
  // 3. PUBLISHING & MEDIA DISTRIBUTION LIFECYCLE
  // =========================================================================

  /**
   * Uploads/creates a new listing on destination portal.
   * If platform is unconfigured or awaiting credentials, returns honest failure (never fakes success).
   */
  uploadProperty(property: Property, options?: any): Promise<{
    success: boolean;
    destinationPropertyId?: string;
    destinationUrl?: string;
    message: string;
    errors?: string[];
  }>;
  upload?(property: Property, options?: any): Promise<{
    success: boolean;
    destinationPropertyId?: string;
    destinationUrl?: string;
    message: string;
    errors?: string[];
  }>;

  /**
   * Updates an existing cloned listing with latest master changes.
   */
  updateProperty(property: Property, destinationPropertyId: string): Promise<{
    success: boolean;
    message: string;
    errors?: string[];
  }>;
  update?(property: Property, destinationPropertyId: string): Promise<{
    success: boolean;
    message: string;
    errors?: string[];
  }>;

  /**
   * Uploads and attaches verified photographs adhering to destination limits.
   */
  uploadPhotos(property: Property, photos: PropertyPhoto[]): Promise<{
    uploadedCount: number;
    errors?: string[];
  }>;

  /**
   * Uploads or links virtual tour videos / YouTube walkthroughs.
   */
  uploadVideos(property: Property, videos: PropertyVideo[]): Promise<{
    uploadedCount: number;
    errors?: string[];
  }>;

  /**
   * Transitions listing from draft/pending to publicly visible status.
   */
  publishProperty(destinationPropertyId: string): Promise<{
    success: boolean;
    message: string;
  }>;

  /**
   * Unpublishes / withdraws listing from active portal syndication without deleting master record.
   */
  unpublishProperty(destinationPropertyId: string): Promise<{
    success: boolean;
    message: string;
  }>;

  /**
   * Archives listing on destination portal.
   */
  archiveProperty(destinationPropertyId: string): Promise<{
    success: boolean;
    message: string;
  }>;

  /**
   * Permanently deletes listing from destination portal where supported.
   */
  deleteProperty(destinationPropertyId: string): Promise<{
    success: boolean;
    message: string;
  }>;
  delete?(destinationPropertyId: string): Promise<{
    success: boolean;
    message: string;
  }>;

  // =========================================================================
  // 4. STATUS MONITORING & SYNCHRONIZATION
  // =========================================================================

  /**
   * Fetches the current live status and last sync timestamp from the portal.
   */
  getStatus(destinationPropertyId: string): Promise<{
    status: DistributionPublicationStatus;
    lastSync?: string;
    destinationUrl?: string;
  }>;

  /**
   * Retrieves raw listing representation from destination platform.
   */
  getDestinationProperty(destinationPropertyId: string): Promise<any>;

  /**
   * Detects and synchronizes delta changes from master property to destination.
   */
  syncChanges(property: Property, destinationPropertyId: string): Promise<{
    success: boolean;
    message: string;
  }>;

  // =========================================================================
  // 5. ERROR HANDLING
  // =========================================================================

  /**
   * Parses platform-specific error responses into user-friendly actionable feedback.
   */
  handleErrors(error: any): { userFriendlyMessage: string; recoverable: boolean };
}
