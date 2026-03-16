import client from "prom-client";
import config from "../config/env.config.js";

const registry = new client.Registry();

if (config.observability.enableMetrics) {
  client.collectDefaultMetrics({
    register: registry,
    prefix: `${config.serviceName.replace(/[^a-zA-Z0-9_]/g, "_")}_`,
  });
}

const httpRequestDurationMs = new client.Histogram({
  name: "http_request_duration_ms",
  help: "HTTP request duration in milliseconds",
  labelNames: ["method", "route", "status_code"],
  buckets: [5, 20, 50, 100, 250, 500, 1000, 2500, 5000],
  registers: [registry],
});

export const requestMetricsMiddleware = (req, res, next) => {
  const startedAt = process.hrtime.bigint();

  res.on("finish", () => {
    const endedAt = process.hrtime.bigint();
    const durationMs = Number(endedAt - startedAt) / 1_000_000;
    const route = req.route?.path || req.path || "unknown";

    httpRequestDurationMs.observe(
      {
        method: req.method,
        route,
        status_code: String(res.statusCode),
      },
      durationMs,
    );
  });

  next();
};

export const getMetrics = async () => {
  return registry.metrics();
};

export const getMetricsContentType = () => registry.contentType;
