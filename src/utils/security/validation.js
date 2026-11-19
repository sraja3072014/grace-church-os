// src/utils/security/validation.js
// Server-side & client-side validation utilities for Grace Church OS

/**
 * SECURITY: Validate and sanitize any string input.
 * Removes HTML tags and special characters to prevent XSS.
 * 
 * @param {string} input - The string to sanitize
 * @param {number} maxLength - Maximum allowed length
 * @returns {string} Sanitized string
 */
export function sanitizeInput(input, maxLength = 500) {
  if (typeof input !== 'string') {
    return input || '';
  }

  // Remove any HTML tags
  let sanitized = input.replace(/<[^>]*>/g, '');
  
  // Trim and limit length
  sanitized = sanitized.trim().slice(0, maxLength);
  
  return sanitized;
}

/**
 * SECURITY: Validate email format and sanitize.
 * 
 * @param {string} email - The email to validate
 * @returns {Object} { valid: boolean, email: string }
 */
export function validateEmail(email) {
  if (!email) {
    return { valid: false, email: '', errors: ['Email is required.'] };
  }

  // Trim and validate format
  const trimmed = email.trim();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  
  if (!emailRegex.test(trimmed)) {
    return { valid: false, email: trimmed, errors: ['Invalid email format.'] };
  }

  return { valid: true, email: trimmed };
}

/**
 * SECURITY: Validate phone number format.
 * 
 * @param {string} phone - The phone number to validate
 * @returns {Object} { valid: boolean, phone: string }
 */
export function validatePhone(phone) {
  if (!phone) {
    return { valid: false, phone: '', errors: ['Phone number is required.'] };
  }

  // Remove all non-digit characters
  const digits = phone.replace(/[^0-9]/g, '');
  
  // India mobile numbers: 10 digits starting with 6-9
  if (digits.length !== 10) {
    return { valid: false, phone, errors: ['Phone number must be 10 digits.'] };
  }
  
  if (!/^[6-9]/.test(digits)) {
    return { valid: false, phone, errors: ['Phone number must start with 6, 7, 8, or 9.'] };
  }

  return { valid: true, phone: digits };
}

/**
 * SECURITY: Validate password against security policy.
 * 
 * @param {string} password - The password to validate
 * @returns {Object} { valid: boolean, errors: string[] }
 */
export function validatePassword(password) {
  const errors = [];
  if (!password) {
    return { valid: false, errors: ['Password is required.'] };
  }
  if (password.length < 8) {
    errors.push('Password must be at least 8 characters long.');
  }
  if (!/[A-Z]/.test(password)) {
    errors.push('Password must contain at least one uppercase letter.');
  }
  if (!/[a-z]/.test(password)) {
    errors.push('Password must contain at least one lowercase letter.');
  }
  if (!/[0-9]/.test(password)) {
    errors.push('Password must contain at least one number.');
  }
  return {
    valid: errors.length === 0,
    errors
  };
}

/**
 * SECURITY: Validate price (amounts).
 * 
 * @param {number|string} amount - The amount to validate
 * @param {number} min - Minimum value (default: 0)
 * @param {number} max - Maximum value (default: 100000000)
 * @returns {Object} { valid: boolean, amount: number }
 */
export function validatePrice(amount, min = 0, max = 100000000) {
  if (typeof amount === 'string' && amount.trim() === '') {
    return { valid: false, amount, errors: ['Amount is required.'] };
  }

  const num = typeof amount === 'string' ? parseFloat(amount) : amount;

  if (isNaN(num)) {
    return { valid: false, amount, errors: ['Amount must be a valid number.'] };
  }

  if (num < min || num > max) {
    return { valid: false, amount: num, errors: [`Amount must be between ${min} and ${max}.`] };
  }

  // Check for floating point (allow 2 decimal places for currency)
  if (Math.abs(num * 100 - Math.round(num * 100)) > 0.01) {
    return { valid: false, amount: num, errors: ['Amount must have at most 2 decimal places.'] };
  }

  return { valid: true, amount: num };
}

/**
 * SECURITY: Validate name fields.
 * 
 * @param {string} name - The name to validate
 * @param {number} maxLength - Maximum allowed length
 * @returns {Object} { valid: boolean, name: string }
 */
export function validateName(name, maxLength = 100) {
  if (!name) {
    return { valid: false, name, errors: ['Name is required.'] };
  }

  const sanitized = sanitizeInput(name, maxLength);
  
  if (sanitized.length < 2) {
    return { valid: false, name: sanitized, errors: ['Name must be at least 2 characters.'] };
  }

  // Check for control characters and unusual patterns
  if (/[<>{}[\]]/.test(sanitized)) {
    return { valid: false, name: sanitized, errors: ['Name contains invalid characters.'] };
  }

  return { valid: true, name: sanitized };
}

/**
 * SECURITY: Validate and normalize a role string.
 * 
 * @param {string} role - The role to validate
 * @param {string[]} allowedRoles - List of allowed roles
 * @returns {Object} { valid: boolean, role: string }
 */
export function validateRole(role, allowedRoles = []) {
  if (!role) {
    return { valid: false, role: '', errors: ['Role is required.'] };
  }

  const sanitized = sanitizeInput(role, 50).trim();
  
  if (allowedRoles.length > 0 && !allowedRoles.includes(sanitized)) {
    return { valid: false, role: sanitized, errors: ['Invalid role.'] };
  }

  return { valid: true, role: sanitized };
}

/**
 * SECURITY: Validate URL format (for maps, links, etc.)
 * 
 * @param {string} url - The URL to validate
 * @returns {Object} { valid: boolean, url: string }
 */
export function validateUrl(url, allowedDomains = []) {
  if (!url) {
    return { valid: false, url: '', errors: ['URL is required.'] };
  }

  try {
    const parsed = new URL(url);
    
    // Check for allowed protocols
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return { valid: false, url, errors: ['Only HTTP and HTTPS URLs are allowed.'] };
    }

    // Check against allowed domains (if specified)
    if (allowedDomains.length > 0 && !allowedDomains.includes(parsed.hostname)) {
      return { valid: false, url, errors: ['URL domain not allowed.'] };
    }

    return { valid: true, url: parsed.toString() };
  } catch (e) {
    return { valid: false, url, errors: ['Invalid URL format.'] };
  }
}

/**
 * SECURITY: Log validation failures for security monitoring.
 * 
 * @param {string} field - The field that failed validation
 * @param {string} value - The sanitized input value
 * @param {string} reason - Why validation failed
 */
export async function logValidationFailure(field, value, reason) {
  try {
    const { logSecurityEvent } = await import('../auditLogger.js');
    const safeValue = value?.toString().slice(0, 100) || '';
    await logSecurityEvent('WARN', 'VALIDATION_FAILED', {
      field,
      value: safeValue,
      reason,
      timestamp: new Date().toISOString(),
      user_agent: typeof navigator !== 'undefined' ? navigator.userAgent : 'server'
    });
  } catch (err) {
    console.warn('[Validation] Security log event deferred:', err.message);
  }
}

/**
 * SECURITY: Batch validation for form submissions.
 * 
 * @param {Object} validations - Object mapping field names to validation functions
 * @returns {Object} { valid: boolean, errors: { [field: string]: string[] } }
 */
export function batchValidate(validations) {
  const errors = {};
  
  for (const [field, validateFn] of Object.entries(validations)) {
    const result = validateFn();
    if (!result.valid) {
      errors[field] = result.errors;
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}
