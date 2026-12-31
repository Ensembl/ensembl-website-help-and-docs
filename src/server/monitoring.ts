import { collectDefaultMetrics, Counter, Histogram, Registry } from '@prometheus-io/client';
import type { FastifyInstance } from 'fastify';

const healthcheckPath = '/healthcheck';
const metricsPath = '/metrics';

const processRegistry = new Registry();
collectDefaultMetrics({ register: processRegistry });

export function isMonitoringRoute(route: string | undefined) {
  return route === healthcheckPath || route === metricsPath;
}

export function registerMonitoring(app: FastifyInstance) {
  // Share the process collectors while keeping request metrics local to this app.
  const registry = Registry.merge([processRegistry]);
  const requests = new Counter({
    name: 'http_requests_total',
    help: 'Total number of HTTP requests',
    labelNames: ['method', 'route', 'status_code'],
    registers: [registry]
  });
  const duration = new Histogram({
    name: 'http_request_duration_seconds',
    help: 'HTTP request duration in seconds',
    labelNames: ['method', 'route'],
    buckets: [0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2, 5, 10],
    registers: [registry]
  });

  app.addHook('onResponse', async (request, reply) => {
    const route = request.routeOptions.url;
    if (isMonitoringRoute(route)) {
      return;
    }

    const labels = { method: request.method, route: route ?? 'unmatched' };
    requests.inc({ ...labels, status_code: `${Math.floor(reply.statusCode / 100)}xx` });
    duration.observe(labels, reply.elapsedTime / 1000);
  });

  app.get(healthcheckPath, async () => 'All good');
  app.get(metricsPath, {
    onError: async (request, _reply, error) => {
      request.log.error({ err: error }, 'Metrics scrape failed');
    }
  }, async (_request, reply) => {
    const body = await registry.metrics();
    return reply.type(registry.contentType).send(body);
  });
}
