import cors from 'cors';

const normalizeOrigin = (origin: string): string => origin.replace(/\/$/, '');

const compactOrigins = (origins: Array<string | undefined | null>): string[] =>
  Array.from(
    new Set(
      origins
        .filter((origin): origin is string => typeof origin === 'string' && origin.trim().length > 0)
        .map((origin) => normalizeOrigin(origin.trim()))
    )
  );

export const dashboardAllowedOrigins = compactOrigins([
  process.env.WEB_URL,
  'http://localhost:3000',
  'http://localhost:3001',
  'http://localhost:3002',
]);

export const dashboardCors = cors({
  origin: dashboardAllowedOrigins,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
});

export const widgetCors = cors({
  origin: true,
  credentials: false,
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
});
