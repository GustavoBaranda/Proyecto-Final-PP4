import client from 'prom-client';

// Crear un registro por defecto
export const register = new client.Registry();

client.collectDefaultMetrics({ register });


export const httpRequestDuration = new client.Histogram({
  name: 'http_request_duration_seconds',
  help: 'Duración de las requests HTTP en segundos',
  labelNames: ['method', 'route', 'status_code'],
  buckets: [0.1, 0.5, 1, 2, 5],
  registers: [register],
});

// Métrica: total de requests por endpoint
export const httpRequestTotal = new client.Counter({
  name: 'http_requests_total',
  help: 'Total de requests HTTP',
  labelNames: ['method', 'route', 'status_code'],
  registers: [register],
});

// Métrica: errores activos
export const httpRequestErrors = new client.Counter({
  name: 'http_request_errors_total',
  help: 'Total de errores HTTP (4xx y 5xx)',
  labelNames: ['method', 'route', 'status_code'],
  registers: [register],
});

// Métrica: tamaño de responses en bytes
export const httpResponseSize = new client.Histogram({
  name: 'http_response_size_bytes',
  help: 'Tamaño de las responses HTTP en bytes',
  labelNames: ['method', 'route', 'status_code'],
  buckets: [100, 500, 1000, 5000, 10000, 50000],
  registers: [register],
});

// Métrica: requests en progreso
export const httpRequestsInProgress = new client.Gauge({
  name: 'http_requests_in_progress',
  help: 'Requests HTTP en progreso',
  labelNames: ['method', 'route'],
  registers: [register],
});

// Middleware para capturar métricas
export const metricsMiddleware = (req, res, next) => {
  const start = Date.now();
  const method = req.method;

 
  const route = (req.baseUrl || '') + (req.route?.path || req.path || 'unknown');

  // Incrementar requests en progreso
  httpRequestsInProgress.labels(String(method), String(route)).inc();

  // Increase a simple request counter (debug-friendly)
  // Note: labels must be strings
  try { httpRequestTotal.labels(String(method), String(route), '0').inc(); } catch (e) {}

  // Use res.on('finish') to capture metrics regardless of how response is sent
  res.on('finish', () => {
    const duration = (Date.now() - start) / 1000; // seconds
    const statusCode = String(res.statusCode || 0);
    const contentLength = res.getHeader ? res.getHeader('content-length') : (res.get ? res.get('content-length') : undefined);
    const responseSize = Number(contentLength) || 0;
    // Debug log: método, ruta, código de estado y duración
    try {
      console.log(`[metrics] ${method} ${route} ${statusCode} ${duration}s size=${responseSize}`);
    } catch (e) {
      // ignore logging errors
    }

    // Record duration
    try {
      httpRequestDuration.labels(String(method), String(route), statusCode).observe(duration);
      // Increment total (use actual status code label)
      httpRequestTotal.labels(String(method), String(route), statusCode).inc();
      // Errors
      if (Number(statusCode) >= 400) {
        httpRequestErrors.labels(String(method), String(route), statusCode).inc();
      }
      // Response size
      httpResponseSize.labels(String(method), String(route), statusCode).observe(responseSize);
    } catch (err) {
      // metrics should not break the request flow
      // eslint-disable-next-line no-console
      console.error('Prometheus metrics capture error:', err && err.message ? err.message : err);
    } finally {
      // Decrement in-progress
      try { httpRequestsInProgress.labels(String(method), String(route)).dec(); } catch (e) {}
    }
  });

  next();
};