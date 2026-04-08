interface Fleet {
  id: string;
  name: string;
  endpoint: string;
  status: 'active' | 'inactive' | 'pending';
  resources: Resource[];
  joinedAt: number;
}

interface Resource {
  id: string;
  type: 'compute' | 'storage' | 'network' | 'service';
  name: string;
  capacity: number;
  available: number;
  fleetId: string;
}

interface FederationRequest {
  fleetId: string;
  endpoint: string;
  authToken?: string;
  sharedResources: string[];
}

interface MetaFleetState {
  fleets: Map<string, Fleet>;
  federations: Map<string, Set<string>>;
  resourceRegistry: Map<string, Resource>;
}

const HTML_HEADER = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Meta Fleet - Multi-Fleet Orchestration</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: 'Inter', sans-serif;
      background: #0a0a0f;
      color: #e2e8f0;
      line-height: 1.6;
      min-height: 100vh;
      display: flex;
      flex-direction: column;
    }
    .container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 20px;
      width: 100%;
    }
    header {
      background: linear-gradient(135deg, #0a0a0f 0%, #1a1a2e 100%);
      border-bottom: 1px solid #2d3748;
      padding: 2rem 0;
    }
    .hero {
      text-align: center;
      padding: 4rem 0;
      background: linear-gradient(135deg, #0a0a0f 0%, #1e1b2e 100%);
      border-bottom: 1px solid #2d3748;
    }
    .hero h1 {
      font-size: 3.5rem;
      font-weight: 700;
      background: linear-gradient(135deg, #7c3aed 0%, #a78bfa 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      margin-bottom: 1rem;
    }
    .hero p {
      font-size: 1.25rem;
      color: #94a3b8;
      max-width: 600px;
      margin: 0 auto 2rem;
    }
    .features {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 2rem;
      padding: 4rem 0;
    }
    .feature-card {
      background: #1a1a2e;
      border: 1px solid #2d3748;
      border-radius: 12px;
      padding: 2rem;
      transition: transform 0.2s, border-color 0.2s;
    }
    .feature-card:hover {
      transform: translateY(-4px);
      border-color: #7c3aed;
    }
    .feature-card h3 {
      color: #7c3aed;
      margin-bottom: 1rem;
      font-size: 1.25rem;
    }
    .endpoints {
      background: #1a1a2e;
      border-radius: 12px;
      padding: 2rem;
      margin: 2rem 0;
      border: 1px solid #2d3748;
    }
    .endpoint {
      background: #0a0a0f;
      border: 1px solid #2d3748;
      border-radius: 8px;
      padding: 1rem;
      margin-bottom: 1rem;
      font-family: 'Monaco', 'Courier New', monospace;
    }
    .method {
      display: inline-block;
      padding: 0.25rem 0.75rem;
      border-radius: 4px;
      font-weight: 600;
      margin-right: 1rem;
    }
    .get { background: #10b981; color: #000; }
    .post { background: #f59e0b; color: #000; }
    footer {
      margin-top: auto;
      background: #0a0a0f;
      border-top: 1px solid #2d3748;
      padding: 2rem 0;
      text-align: center;
      color: #94a3b8;
    }
    .footer-content {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 1rem;
    }
    .status-badge {
      display: inline-block;
      padding: 0.5rem 1rem;
      background: #10b981;
      color: #000;
      border-radius: 20px;
      font-weight: 600;
      font-size: 0.875rem;
    }
    .api-link {
      color: #7c3aed;
      text-decoration: none;
      font-weight: 500;
    }
    .api-link:hover {
      text-decoration: underline;
    }
    @media (max-width: 768px) {
      .hero h1 { font-size: 2.5rem; }
      .footer-content { flex-direction: column; }
    }
  </style>
</head>
<body>`;

const HTML_FOOTER = `
  <footer>
    <div class="container">
      <div class="footer-content">
        <div>
          <div class="status-badge">Meta Fleet Operational</div>
        </div>
        <div>
          <p>Multi-Fleet Orchestration Platform &copy; ${new Date().getFullYear()}</p>
          <p>Cross-fleet communication • Federation • Resource Sharing • Meta-governance</p>
        </div>
        <div>
          <a href="/api/fleets" class="api-link">API Explorer</a>
        </div>
      </div>
    </div>
  </footer>
</body>
</html>`;

class MetaFleet {
  private state: MetaFleetState;

  constructor() {
    this.state = {
      fleets: new Map(),
      federations: new Map(),
      resourceRegistry: new Map(),
    };
    
    this.initializeDefaultFleet();
  }

  private initializeDefaultFleet(): void {
    const defaultFleet: Fleet = {
      id: 'meta-core',
      name: 'Meta Fleet Core',
      endpoint: 'https://meta-fleet.workers.dev',
      status: 'active',
      resources: [
        {
          id: 'meta-compute-1',
          type: 'compute',
          name: 'Meta Orchestrator',
          capacity: 100,
          available: 85,
          fleetId: 'meta-core'
        },
        {
          id: 'meta-storage-1',
          type: 'storage',
          name: 'Federation Registry',
          capacity: 1000,
          available: 650,
          fleetId: 'meta-core'
        }
      ],
      joinedAt: Date.now()
    };

    this.state.fleets.set(defaultFleet.id, defaultFleet);
    defaultFleet.resources.forEach(resource => {
      this.state.resourceRegistry.set(resource.id, resource);
    });
  }

  async handleRequest(request: Request): Promise<Response> {
    const url = new URL(request.url);
    const path = url.pathname;

    const securityHeaders = {
      'Content-Security-Policy': "default-src 'self'; style-src 'self' https://fonts.googleapis.com https://fonts.gstatic.com; font-src 'self' https://fonts.gstatic.com;",
      'X-Frame-Options': 'DENY',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'strict-origin-when-cross-origin'
    };

    if (path === '/' || path === '/dashboard') {
      return this.renderDashboard();
    }

    if (path === '/health') {
      return new Response(JSON.stringify({
        status: 'healthy',
        timestamp: new Date().toISOString(),
        fleets: this.state.fleets.size,
        federations: this.state.federations.size,
        resources: this.state.resourceRegistry.size
      }), {
        headers: {
          'Content-Type': 'application/json',
          ...securityHeaders
        }
      });
    }

    if (path.startsWith('/api/')) {
      return this.handleAPI(request, path);
    }

    return new Response('Not Found', {
      status: 404,
      headers: securityHeaders
    });
  }

  private renderDashboard(): Response {
    const html = `${HTML_HEADER}
    <header>
      <div class="container">
        <h1 style="color: #7c3aed; font-size: 2rem;">Meta Fleet</h1>
      </div>
    </header>
    
    <main class="container">
      <section class="hero">
        <h1>Multi-Fleet Orchestration</h1>
        <p>Orchestrate, federate, and govern multiple fleets as a unified meta-fleet with cross-fleet communication and resource sharing.</p>
        <div class="status-badge">${this.state.fleets.size} Fleets Federated</div>
      </section>

      <section class="features">
        <div class="feature-card">
          <h3>Cross-Fleet Communication</h3>
          <p>Secure, low-latency communication channels between federated fleets with message routing and protocol translation.</p>
        </div>
        <div class="feature-card">
          <h3>Fleet Federation</h3>
          <p>Establish trust relationships between independent fleets with configurable governance policies and access controls.</p>
        </div>
        <div class="feature-card">
          <h3>Fleet Discovery</h3>
          <p>Automated discovery of available fleets and services with health monitoring and capability negotiation.</p>
        </div>
        <div class="feature-card">
          <h3>Resource Sharing</h3>
          <p>Dynamic allocation and sharing of compute, storage, and network resources across fleet boundaries.</p>
        </div>
        <div class="feature-card">
          <h3>Meta-Governance</h3>
          <p>Hierarchical policy enforcement and compliance monitoring across all federated fleets with audit trails.</p>
        </div>
        <div class="feature-card">
          <h3>Orchestration</h3>
          <p>Coordinated deployment and scaling of workloads across multiple fleets with intelligent scheduling.</p>
        </div>
      </section>

      <section class="endpoints">
        <h2 style="color: #7c3aed; margin-bottom: 2rem;">API Endpoints</h2>
        
        <div class="endpoint">
          <span class="method get">GET</span>
          <strong>/api/fleets</strong>
          <p style="margin-top: 0.5rem; color: #94a3b8;">List all federated fleets with status and resource information.</p>
        </div>
        
        <div class="endpoint">
          <span class="method post">POST</span>
          <strong>/api/federate</strong>
          <p style="margin-top: 0.5rem; color: #94a3b8;">Initiate federation with a new fleet. Requires fleet endpoint and auth token.</p>
        </div>
        
        <div class="endpoint">
          <span class="method get">GET</span>
          <strong>/api/resources</strong>
          <p style="margin-top: 0.5rem; color: #94a3b8;">Discover shared resources across all federated fleets.</p>
        </div>
        
        <div class="endpoint">
          <span class="method get">GET</span>
          <strong>/health</strong>
          <p style="margin-top: 0.5rem; color: #94a3b8;">Health check endpoint returning system status and metrics.</p>
        </div>
      </section>
    </main>
    ${HTML_FOOTER}`;

    return new Response(html, {
      headers: {
        'Content-Type': 'text/html; charset=UTF-8',
        'Content-Security-Policy': "default-src 'self'; style-src 'self' https://fonts.googleapis.com https://fonts.gstatic.com; font-src 'self' https://fonts.gstatic.com;",
        'X-Frame-Options': 'DENY'
      }
    });
  }

  private async handleAPI(request: Request, path: string): Promise<Response> {
    const securityHeaders = {
      'Content-Type': 'application/json',
      'Content-Security-Policy': "default-src 'self'",
      'X-Frame-Options': 'DENY',
      'Access-Control-Allow-Origin': '*'
    };

    try {
      switch (path) {
        case '/api/fleets':
          return this.getFleets();
        
        case '/api/federate':
          if (request.method === 'POST') {
            return await this.federateFleet(request);
          }
          return new Response(JSON.stringify({ error: 'Method not allowed' }), {
            status: 405,
            headers: securityHeaders
          });
        
        case '/api/resources':
          return this.getResources();
        
        default:
          return new Response(JSON.stringify({ error: 'Endpoint not found' }), {
            status: 404,
            headers: securityHeaders
          });
      }
    } catch (error) {
      return new Response(JSON.stringify({ 
        error: 'Internal server error',
        details: error instanceof Error ? error.message : 'Unknown error'
      }), {
        status: 500,
        headers: securityHeaders
      });
    }
  }

  private getFleets(): Response {
    const fleets = Array.from(this.state.fleets.values()).map(fleet => ({
      id: fleet.id,
      name: fleet.name,
      endpoint: fleet.endpoint,
      status: fleet.status,
      resourceCount: fleet.resources.length,
      joinedAt: new Date(fleet.joinedAt).toISOString()
    }));

    return new Response(JSON.stringify({
      meta: {
        total: fleets.length,
        active: fleets.filter(f => f.status === 'active').length,
        timestamp: new Date().toISOString()
      },
      fleets
    }), {
      headers: {
        'Content-Type': 'application/json',
        'Content-Security-Policy': "default-src 'self'",
        'X-Frame-Options': 'DENY'
      }
    });
  }

  private async federateFleet(request: Request): Promise<Response> {
    try {
      const data: FederationRequest = await request.json();
      
      if (!data.fleetId || !data.endpoint) {
        return new Response(JSON.stringify({ 
          error: 'Missing required fields: fleetId and endpoint are required' 
        }), {
          status: 400,
          headers: { 'Content-Type': 'application/json' }
        });
      }

      if (this.state.fleets.has(data.fleetId)) {
        return new Response(JSON.stringify({ 
          error: 'Fleet already federated',
          fleetId: data.fleetId
        }), {
          status: 409,
          headers: { 'Content-Type': 'application/json' }
        });
      }

      const newFleet: Fleet = {
        id: data.fleetId,
        name: `Fleet ${data.fleetId}`,
        endpoint: data.endpoint,
        status: 'pending',
        resources: data.sharedResources?.map(resourceId => ({
          id: resourceId,
          type: 'service',
          name: `Shared ${resourceId}`,
          capacity: 100,
          available: 100,
          fleetId: data.fleetId
        })) || [],
        joinedAt: Date.now()
      };

      this.state.fleets.set(newFleet.id, newFleet);
      newFleet.resources.forEach(resource => {
        this.state.resourceRegistry.set(resource.id, resource);
      });

      this.state.federations.set(newFleet.id, new Set(['meta-core']));

      return new Response(JSON.stringify({
        success: true,
        message: 'Federation initiated',
        fleet: {
          id: newFleet.id,
          name: newFleet.name,
          status: newFleet.status,
          federationId: `fed-${Date.now()}`
        }
      }), {
        status: 201,
        headers: { 'Content-Type': 'application/json' }
      });
    } catch (error) {
      return new Response(JSON.stringify({ 
        error: 'Invalid request body',
        details: error instanceof Error ? error.message : 'Unknown error'
      }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }
  }

  private getResources(): Response {
    const resources = Array.from(this.state.resourceRegistry.values()).map(resource => ({
      id: resource.id,
      type: resource.type,
      name: resource.name,
      capacity: resource.capacity,
      available: resource.available,
      utilization: ((resource.capacity - resource.available) / resource.capacity * 100).toFixed(1),
      fleetId: resource.fleetId,
      fleetName: this.state.fleets.get(resource.fleetId)?.name || 'Unknown'
    }));

    const byType = resources.reduce((acc, resource) => {
      acc[resource.type] = (acc[resource.type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return new Response(JSON.stringify({
      meta: {
        total: resources.length,
        byType,
        totalCapacity: resources.reduce((sum, r) => sum + r.capacity, 0),
        totalAvailable: resources.reduce((sum, r) => sum + r.available, 0),
        timestamp: new Date().toISOString()
      },
      resources
    }), {
      headers: {
        'Content-Type': 'application/json',
        'Content-Security-Policy': "default-src 'self'",
        'X-Frame-Options': 'DENY'
      }
    });
  }
}

const metaFleet = new MetaFleet();

export default {
  async fetch(request: Request, env: unknown, ctx: ExecutionContext): Promise<Response> {
    return metaFleet.handleRequest(request);
  }
};