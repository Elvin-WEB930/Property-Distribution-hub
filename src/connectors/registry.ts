// src/connectors/registry.ts
/**
 * Universal Property Distribution Engine — Connector Registry
 * 
 * Implements a registry pattern to manage, instantiate, and configure
 * different PropertyPortalConnector implementations across Pelser Real Estate's
 * distribution ecosystem.
 */

import { PropertyPortalConnector } from './types.ts';
import { ZapHubConnector } from './zapConnector.ts';
import { Property24Connector } from './property24Connector.ts';
import { PrivatePropertyConnector } from './privatePropertyConnector.ts';
import { MyRoofConnector } from './myroofConnector.ts';
import { GenericFeedConnector } from './genericFeedConnector.ts';
import { ConnectorConfig, PortalId, ConnectorStatus } from '../types/index.ts';

export type ConnectorConstructor = new () => PropertyPortalConnector;
export type ConnectorFactory = (config?: Partial<ConnectorConfig>) => PropertyPortalConnector;

export interface ConnectorRegistryOptions {
  autoRegisterDefaults?: boolean;
}

/**
 * ConnectorRegistry
 * Central management and instantiation engine for property syndication connectors.
 */
export class ConnectorRegistry {
  private instances: Map<PortalId, PropertyPortalConnector> = new Map();
  private factories: Map<PortalId, ConnectorFactory> = new Map();

  constructor(options: ConnectorRegistryOptions = { autoRegisterDefaults: true }) {
    if (options.autoRegisterDefaults) {
      this.registerDefaultFactories();
    }
  }

  /**
   * Registers standard built-in connector factories and initializes default singletons.
   */
  private registerDefaultFactories(): void {
    // 1. ZAP Hub
    this.registerFactory('zap_hub', (cfg) => {
      const conn = new ZapHubConnector();
      if (cfg) conn.config = { ...conn.config, ...cfg };
      return conn;
    });

    // 2. Property24
    this.registerFactory('property24', (cfg) => {
      const conn = new Property24Connector();
      if (cfg) conn.config = { ...conn.config, ...cfg };
      return conn;
    });

    // 3. Private Property
    this.registerFactory('private_property', (cfg) => {
      const conn = new PrivatePropertyConnector();
      if (cfg) conn.config = { ...conn.config, ...cfg };
      return conn;
    });

    // 4. MyRoof
    this.registerFactory('myroof', (cfg) => {
      const conn = new MyRoofConnector();
      if (cfg) conn.config = { ...conn.config, ...cfg };
      return conn;
    });

    // 5. Generic Syndication Feed
    this.registerFactory('generic_feed', (cfg) => {
      const conn = new GenericFeedConnector();
      if (cfg) conn.config = { ...conn.config, ...cfg };
      return conn;
    });

    // Pre-instantiate singletons for default portals
    this.createConnector('zap_hub');
    this.createConnector('property24');
    this.createConnector('private_property');
    this.createConnector('myroof');
    this.createConnector('generic_feed');
  }

  /**
   * Registers a connector factory function for a portal ID.
   */
  public registerFactory(portalId: PortalId, factory: ConnectorFactory): void {
    this.factories.set(portalId, factory);
  }

  /**
   * Registers a connector class constructor for a portal ID.
   */
  public registerClass(portalId: PortalId, ConnectorClass: ConnectorConstructor): void {
    this.factories.set(portalId, (cfg) => {
      const conn = new ConnectorClass();
      if (cfg) {
        conn.config = { ...conn.config, ...cfg };
        if (cfg.status) conn.status = cfg.status;
      }
      return conn;
    });
  }

  /**
   * Registers an already instantiated PropertyPortalConnector.
   */
  public register(connector: PropertyPortalConnector): void {
    this.instances.set(connector.id, connector);
    // Also store a factory that returns this instance or a clone
    if (!this.factories.has(connector.id)) {
      this.factories.set(connector.id, () => connector);
    }
  }

  /**
   * Alias for register()
   */
  public registerConnector(connector: PropertyPortalConnector): void {
    this.register(connector);
  }

  /**
   * Instantiates a fresh connector instance using the registered factory.
   */
  public createConnector(portalId: PortalId, customConfig?: Partial<ConnectorConfig>): PropertyPortalConnector {
    const factory = this.factories.get(portalId);
    if (!factory) {
      throw new Error(`No connector registered or configured for portal ID: "${portalId}"`);
    }

    const instance = factory(customConfig);
    this.instances.set(portalId, instance);
    return instance;
  }

  /**
   * Retrieves the active connector instance for the given portal ID.
   * If not yet instantiated but a factory exists, it instantiates it on-demand.
   */
  public getConnector(portalId: PortalId): PropertyPortalConnector | undefined {
    let instance = this.instances.get(portalId);
    if (!instance && this.factories.has(portalId)) {
      instance = this.createConnector(portalId);
    }
    return instance;
  }

  /**
   * Alias for getConnector()
   */
  public getInstance(portalId: PortalId): PropertyPortalConnector | undefined {
    return this.getConnector(portalId);
  }

  /**
   * Checks if a connector is registered (either active instance or registered factory).
   */
  public has(portalId: PortalId): boolean {
    return this.instances.has(portalId) || this.factories.has(portalId);
  }

  /**
   * Alias for has()
   */
  public hasConnector(portalId: PortalId): boolean {
    return this.has(portalId);
  }

  /**
   * Removes an instance and factory from the registry.
   */
  public unregister(portalId: PortalId): boolean {
    const hadInstance = this.instances.delete(portalId);
    const hadFactory = this.factories.delete(portalId);
    return hadInstance || hadFactory;
  }

  /**
   * Returns all active connector instances.
   */
  public getAllConnectors(): PropertyPortalConnector[] {
    // Ensure all registered factories have instances
    for (const portalId of this.factories.keys()) {
      if (!this.instances.has(portalId)) {
        this.createConnector(portalId);
      }
    }
    return Array.from(this.instances.values());
  }

  /**
   * Returns all portal IDs currently registered.
   */
  public getRegisteredPortalIds(): PortalId[] {
    const ids = new Set<PortalId>([...this.factories.keys(), ...this.instances.keys()]);
    return Array.from(ids);
  }

  /**
   * Returns the configuration of all active connectors.
   */
  public getAllConfigs(): ConnectorConfig[] {
    return this.getAllConnectors().map((c) => c.config);
  }

  /**
   * Returns only connectors with a specific connection status (e.g. 'CONNECTED').
   */
  public getConnectorsByStatus(status: ConnectorStatus): PropertyPortalConnector[] {
    return this.getAllConnectors().filter((c) => c.status === status || c.config.status === status);
  }

  /**
   * Returns only currently active/connected connectors.
   */
  public getActiveConnectors(): PropertyPortalConnector[] {
    return this.getConnectorsByStatus('CONNECTED');
  }

  /**
   * Updates credentials or configuration for a specific connector.
   */
  public updateConnectorConfig(portalId: PortalId, partialConfig: Partial<ConnectorConfig>): PropertyPortalConnector {
    const connector = this.getConnector(portalId);
    if (!connector) {
      throw new Error(`Cannot update config: Connector "${portalId}" not found in registry.`);
    }

    connector.config = {
      ...connector.config,
      ...partialConfig
    };

    if (partialConfig.status) {
      connector.status = partialConfig.status;
    }

    return connector;
  }

  /**
   * Resets all instances back to initial state.
   */
  public reset(): void {
    this.instances.clear();
    this.factories.clear();
    this.registerDefaultFactories();
  }
}

/** Global singleton instance */
export const connectorRegistry = new ConnectorRegistry();
