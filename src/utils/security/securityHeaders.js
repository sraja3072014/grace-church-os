// src/utils/security/securityHeaders.js
// Security headers for Grace Church OS
// These headers should be applied to all HTTP responses (Vite preview, Tauri, web).

export const SECURITY_HEADERS = {
  // Content Security Policy - restrict resource loading
  'Content-Security-Policy': `
    default-src 'self';
    script-src 'self' 'unsafe-eval' 'unsafe-inline';
    style-src 'self' 'unsafe-inline';
    img-src 'self' data: https: blob:;
    font-src 'self' data:;
    connect-src 'self' https://*.supabase.co wss://*.supabase.co;
    frame-ancestors 'none';
    base-uri 'self';
    form-action 'self';
    object-src 'none';
    worker-src 'self';
  `.replace(/\s+/g, ' ').trim(),
  
  // Prevent MIME type sniffing
  'X-Content-Type-Options': 'nosniff',
  
  // Prevent clickjacking
  'X-Frame-Options': 'DENY',
  
  // Referrer policy
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  
  // Permissions policy (feature policy)
  'Permissions-Policy': 'geolocation=(), microphone=(), camera=()',
  
  // Cross-site scripting protection
  'X-XSS-Protection': '1; mode=block',
  
  // Strict transport security (for HTTPS)
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains; preload',
  
  // Cache control for sensitive content
  'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
  'Pragma': 'no-cache',
  'Expires': '0',
};

/**
 * Check if a header allows scripts (for debugging only)
 */
export function isCheckoutHeaderSafe(headerName, headerValue) {
  const header = headerName.toLowerCase();
  if (header === 'content-security-policy') {
    // Block dangerous CSP directives
    if (headerValue.includes("'unsafe-inline'") && !headerValue.includes("'strict-dynamic'")) {
      return false;
    }
  }
  return true;
}
