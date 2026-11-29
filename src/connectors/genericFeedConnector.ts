// src/connectors/genericFeedConnector.ts
import { Property, PropertyPhoto, PropertyVideo, ConnectorStatus, ConnectorConfig, ConnectorCapabilities, DistributionValidationResult, DistributionPublicationStatus } from '../types/index.ts';
import { PropertyPortalConnector, ConnectorRequirements } from './types.ts';

export class GenericFeedConnector implements PropertyPortalConnector {
  public id = 'generic_feed';
  public name = 'Generic Syndication Feed';

  public get status(): ConnectorStatus {
    return this.config.status;
  }
  public set status(value: ConnectorStatus) {
    this.config.status = value;
  }

  public get requirements(): ConnectorRequirements {
    return this.config.requirements;
  }

  public capabilities: ConnectorCapabilities = {
    supportsCreate: true,
    supportsUpdate: true,
    supportsDelete: true,
    supportsUnpublish: true,
    supportsPhotos: true,
    maxPhotos: 50,
    supportsVideos: true,
    maxVideos: 10,
    supportsDocuments: true,
    supportsFloorPlans: true,
    supportsVirtualTours: true,
    supportsAgentProfiles: true,
    supportsAvailability: true,
    supportsStatusChecking: true,
    supportsWebhooks: true,
    supportsFeeds: true
  };

  public config: ConnectorConfig = {
    id: 'generic_feed',
    name: 'Universal Syndication Feeds (JSON / XML / CSV)',
    tagline: 'Automated real-time data feeds for property aggregators, partner websites, and future portals',
    category: 'SYNDICATION_FEED',
    status: 'CONNECTED',
    connectionState: 'ACTIVE',
    authType: 'API_KEY',
    endpointUrl: '/api/distribution/feeds/syndication.json',
    accountRef: 'PELSER-FEED-365',
    feedUrl: '/api/distribution/feeds/syndication.json',
    credentialsMasked: {
      apiKeySet: true,
      secretSet: true,
      partnerIdSet: true
    },
    capabilities: this.capabilities,
    requirements: {
      prerequisites: [
        'Read access to Pelser Syndication Feed URL',
        'Valid Feed Secret Token or Whitelisted IP'
      ],
      requiredFields: ['All standard Pelser property fields'],
      supportedMedia: ['All verified high-resolution photographs', 'Virtual tour URLs'],
      technicalDocsUrl: '/api/distribution/feeds/specifications',
      approvalProcessNotes: 'Open endpoint for automated property syndication. Readily consumable by any portal API or XML/JSON feed reader.'
    },
    propertiesCount: 0,
    createdAt: '2026-09-27T00:00:00.000Z',
    updatedAt: new Date().toISOString()
  };

  public async authenticate(): Promise<{ success: boolean; message: string }> {
    return { success: true, message: 'Syndication feeds are active and accessible.' };
  }

  public async testConnection(): Promise<{ success: boolean; latencyMs?: number; message: string }> {
    return {
      success: true,
      latencyMs: 45,
      message: 'Universal Syndication Feed generator online. Serving JSON, XML, and CSV feeds.'
    };
  }

  public validateProperty(property: Property): DistributionValidationResult {
    const errors: string[] = [];
    if (!property.title) errors.push('Title is required');
    if (!property.price) errors.push('Price is required');

    return {
      valid: errors.length === 0,
      errors,
      warnings: [],
      portalId: this.id,
      portalName: this.name
    };
  }

  public mapProperty(property: Property): any {
    const approvedPhotos = (property.photos || []).filter(p => p.approvalStatus !== 'REJECTED');
    return {
      id: property.id,
      masterReference: property.masterReference,
      title: property.title,
      price: property.price,
      formattedPrice: property.formattedPrice,
      propertyType: property.propertyType,
      suburb: property.suburb,
      city: property.city,
      province: property.province,
      bedrooms: property.bedrooms,
      bathrooms: property.bathrooms,
      garages: property.garages,
      floorSize: property.floorSize,
      erfSize: property.erfSize,
      description: property.description,
      practitioner: {
        name: property.practitionerName,
        id: property.practitionerId,
        branch: property.branchName
      },
      photos: approvedPhotos.map((p, idx) => ({ order: idx + 1, url: p.url })),
      videos: (property.videos || []).map(v => v.url),
      sourceUrl: property.sourceUrl,
      updatedAt: property.updatedAt || new Date().toISOString()
    };
  }

  public async uploadProperty(property: Property, _options?: any): Promise<{
    success: boolean;
    destinationPropertyId?: string;
    destinationUrl?: string;
    message: string;
  }> {
    const destinationPropertyId = `FEED-${property.sourceId || property.id.replace('ELV-', '')}`;
    return {
      success: true,
      destinationPropertyId,
      destinationUrl: '/api/distribution/feeds/syndication.json',
      message: `Property ${property.masterReference} included in active Universal Syndication Feed.`
    };
  }

  public async updateProperty(property: Property, destinationPropertyId: string): Promise<{ success: boolean; message: string }> {
    return { success: true, message: `Feed record ${destinationPropertyId} updated.` };
  }

  public async uploadPhotos(property: Property, photos: PropertyPhoto[]): Promise<{ uploadedCount: number }> {
    return { uploadedCount: photos.length };
  }

  public async uploadVideos(property: Property, videos: PropertyVideo[]): Promise<{ uploadedCount: number }> {
    return { uploadedCount: videos.length };
  }

  public async publishProperty(destinationPropertyId: string): Promise<{ success: boolean; message: string }> {
    return { success: true, message: `Property published to feed.` };
  }

  public async unpublishProperty(destinationPropertyId: string): Promise<{ success: boolean; message: string }> {
    return { success: true, message: `Property removed from feed.` };
  }

  public async archiveProperty(destinationPropertyId: string): Promise<{ success: boolean; message: string }> {
    return { success: true, message: `Property archived in feed.` };
  }

  public async deleteProperty(destinationPropertyId: string): Promise<{ success: boolean; message: string }> {
    return { success: true, message: `Property removed from feed.` };
  }

  // Capability aliases
  public validate(property: Property) { return this.validateProperty(property); }
  public map(property: Property) { return this.mapProperty(property); }
  public upload(property: Property, options?: any) { return this.uploadProperty(property, options); }
  public update(property: Property, destinationPropertyId: string) { return this.updateProperty(property, destinationPropertyId); }
  public delete(destinationPropertyId: string) { return this.deleteProperty(destinationPropertyId); }

  public async getStatus(destinationPropertyId: string): Promise<{
    status: DistributionPublicationStatus;
    lastSync?: string;
    destinationUrl?: string;
  }> {
    return { status: 'PUBLISHED', lastSync: new Date().toISOString(), destinationUrl: '/api/distribution/feeds/syndication.json' };
  }

  public async getDestinationProperty(destinationPropertyId: string): Promise<any> {
    return { id: destinationPropertyId, portal: 'GENERIC_FEED' };
  }

  public async syncChanges(property: Property, destinationPropertyId: string): Promise<{ success: boolean; message: string }> {
    return { success: true, message: `Feed updated for ${destinationPropertyId}.` };
  }

  public handleErrors(error: any): { userFriendlyMessage: string; recoverable: boolean } {
    return { userFriendlyMessage: error?.message || 'Feed error', recoverable: true };
  }
}
