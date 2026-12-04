import 'dotenv/config';

export type StaffRole = 'owner' | 'admin' | 'cashier';

export const env = {
  // Multi-surface URLs
  publicBaseUrl:
    process.env.PUBLIC_BASE_URL || 'http://www.tumbass.localhost:5173',
  tenantBaseUrl:
    process.env.TENANT_BASE_URL || 'http://banyubening.tumbass.localhost:5173',
  platformBaseUrl:
    process.env.PLATFORM_BASE_URL || 'http://admin.tumbass.localhost:5173',
  apiBaseUrl: process.env.API_BASE_URL || 'http://localhost:4050',
  aiBaseUrl: process.env.AI_BASE_URL || 'http://localhost:8000',

  // Staff credentials
  ownerEmail: process.env.OWNER_EMAIL || 'banyubening@tumbass.my.id',
  ownerPassword: process.env.OWNER_PASSWORD || 'Password123!',
  ownerPin: process.env.OWNER_PIN || '123456',

  adminEmail: process.env.ADMIN_EMAIL || 'banyubening.admin@tumbass.my.id',
  adminPassword: process.env.ADMIN_PASSWORD || 'Password123!',

  cashierEmail: process.env.CASHIER_EMAIL || 'banyubening.cashier@tumbass.my.id',
  cashierPassword: process.env.CASHIER_PASSWORD || 'Password123!',

  // Platform Admin
  platformAdminEmail: process.env.PLATFORM_ADMIN_EMAIL || 'admin@tumbass.my.id',
  platformAdminPassword: process.env.PLATFORM_ADMIN_PASSWORD || '',

  // Seeded table QR token (optional override)
  seededTableToken: process.env.SEEDED_TABLE_TOKEN || '',

  // Negative test credentials
  invalidEmail: process.env.INVALID_EMAIL || 'wrong@tumbass.my.id',
  invalidPassword: process.env.INVALID_PASSWORD || 'WrongPassword123!',

  defaultTimeout: Number(process.env.DEFAULT_TIMEOUT) || 30_000,
  isCI: !!process.env.CI,
};

export function credentialsForRole(role: StaffRole): {
  email: string;
  password: string;
} {
  if (role === 'owner') {
    return { email: env.ownerEmail, password: env.ownerPassword };
  }
  if (role === 'admin') {
    return { email: env.adminEmail, password: env.adminPassword };
  }
  return { email: env.cashierEmail, password: env.cashierPassword };
}
