// src/config/securityConfig.js
// Security configuration for Grace Church OS
// Environment-based security settings

/**
 * Detect if running in production mode.
 * In Vite/Tauri: import.meta.env.PROD
 * In Node: process.env.NODE_ENV === 'production'
 */
export const IS_PRODUCTION = 
  (typeof import.meta !== 'undefined' && Boolean(import.meta.env?.PROD)) ||
  (typeof process !== 'undefined' && process.env?.NODE_ENV === 'production');

/**
 * Detect if running in development mode.
 */
export const IS_DEVELOPMENT = !IS_PRODUCTION;

/**
 * Security configuration object.
 * Settings adjust based on environment.
 */
export const SECURITY_CONFIG = {
  // Debug mode - should always be false in production
  DEBUG: {
    enabled: false,
    logLevel: 'ERROR', // 'ERROR' | 'WARN' | 'INFO' | 'DEBUG'
  },

  // HTTPS enforcement
  HTTPS: {
    enabled: IS_PRODUCTION,
    requireSecure: IS_PRODUCTION,
    // For Tauri, HTTPS is enforced at the app level
    // For web deployment, enforce via reverse proxy or CDN
  },

  // Security headers
  SECURITY_HEADERS: {
    enabled: IS_PRODUCTION,
    headers: {
      'Content-Security-Policy': `default-src 'self'; connect-src 'self' https://*.supabase.co wss://*.supabase.co; frame-ancestors 'none';`,
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'Permissions-Policy': 'geolocation=(), microphone=(), camera=()',
    },
  },

  // Rate limiting
  RATE_LIMITING: {
    enabled: IS_PRODUCTION,
    loginAttempts: 5,
    loginWindowMs: 15 * 60 * 1000, // 15 minutes
    apiCalls: 100,
    apiWindowMs: 60 * 1000, // 1 minute
  },

  // Session timeout (minutes)
  SESSION_TIMEOUT: {
    default: 30,
    idle: 30,
    absolute: 120,
  },

  // Password policy
  PASSWORD_POLICY: {
    minLength: 12,
    requireUppercase: true,
    requireLowercase: true,
    requireNumbers: true,
    requireSpecial: true,
  },

  // File upload limits
  UPLOAD_LIMITS: {
    maxSizeMB: IS_PRODUCTION ? 5 : 10,
    maxImageDimensions: { width: 4000, height: 4000 },
    allowedTypes: ['image/jpeg', 'image/png', 'image/jpg'],
  },

  // CORS - NEVER use '*' in production
  CORS: {
    allowedOrigins: IS_PRODUCTION 
      ? ['https://gracchurch.test'] 
      : ['http://localhost:5173', 'http://127.0.0.1:5173'],
    allowCredentials: false,
    maxAge: 86400, // 24 hours
  },

  // CORS - Supabase edge function (set via environment variable)
  SUPEREDGE_ORIGIN: (typeof process !== 'undefined' && process.env?.ALLOWED_ORIGIN) || (IS_PRODUCTION ? 'https://gracchurch.test' : 'http://localhost:5173'),
};

/**
 * Get the current security configuration.
 */
export function getSecurityConfig() {
  return SECURITY_CONFIG;
}

/**
 * Check if debug mode is enabled.
 */
export function isDebugEnabled() {
  return SECURITY_CONFIG.DEBUG.enabled;
}

/**
 * Get safe log level string.
 */
export function getLogLevel() {
  const level = SECURITY_CONFIG.DEBUG.logLevel || 'ERROR';
  const levels = ['ERROR', 'WARN', 'INFO', 'DEBUG'];
  return levels.includes(level) ? level : 'ERROR';
}
