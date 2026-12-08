import type { UserRole } from '../types/logistics';

export type AccessLevel = 'Manage' | 'View' | 'None';

export const ROLE_LABELS: Record<UserRole, string> = {
  super_admin: 'Super Admin',
  company_admin: 'Company Admin',
  ops_manager: 'Operations Manager',
  dispatcher: 'Dispatcher',
  driver: 'Driver / Rider',
  accountant: 'Accountant',
  customer: 'Customer',
};

export const ALL_ROLES: UserRole[] = [
  'super_admin',
  'company_admin',
  'ops_manager',
  'dispatcher',
  'driver',
  'accountant',
  'customer',
];

export const PERMISSION_MATRIX: Array<{
  module: string;
  routes: string[];
  access: Record<UserRole, AccessLevel>;
}> = [
  {
    module: 'Dashboard & Reports',
    routes: ['/dashboard', '/reports'],
    access: {
      super_admin: 'Manage',
      company_admin: 'Manage',
      ops_manager: 'Manage',
      dispatcher: 'View',
      driver: 'None',
      accountant: 'View',
      customer: 'None',
    },
  },
  {
    module: 'Bookings',
    routes: ['/bookings'],
    access: {
      super_admin: 'Manage',
      company_admin: 'Manage',
      ops_manager: 'Manage',
      dispatcher: 'View',
      driver: 'None',
      accountant: 'View',
      customer: 'Manage',
    },
  },
  {
    module: 'Shipments & Tracking',
    routes: ['/shipments', '/tracking'],
    access: {
      super_admin: 'Manage',
      company_admin: 'Manage',
      ops_manager: 'Manage',
      dispatcher: 'Manage',
      driver: 'View',
      accountant: 'View',
      customer: 'View',
    },
  },
  {
    module: 'Dispatch & Drivers',
    routes: ['/dispatch'],
    access: {
      super_admin: 'Manage',
      company_admin: 'Manage',
      ops_manager: 'Manage',
      dispatcher: 'Manage',
      driver: 'View',
      accountant: 'None',
      customer: 'None',
    },
  },
  {
    module: 'Customers & Rates',
    routes: ['/customers', '/rates'],
    access: {
      super_admin: 'Manage',
      company_admin: 'Manage',
      ops_manager: 'Manage',
      dispatcher: 'View',
      driver: 'None',
      accountant: 'View',
      customer: 'None',
    },
  },
  {
    module: 'Billing, Invoices & Statements',
    routes: ['/billing'],
    access: {
      super_admin: 'Manage',
      company_admin: 'Manage',
      ops_manager: 'View',
      dispatcher: 'None',
      driver: 'None',
      accountant: 'Manage',
      customer: 'View',
    },
  },
  {
    module: 'Administration & Settings',
    routes: ['/settings', '/admin'],
    access: {
      super_admin: 'Manage',
      company_admin: 'Manage',
      ops_manager: 'View',
      dispatcher: 'None',
      driver: 'None',
      accountant: 'None',
      customer: 'None',
    },
  },
];

export function getRouteAccessLevel(role: UserRole, pathname: string): AccessLevel {
  for (const entry of PERMISSION_MATRIX) {
    if (entry.routes.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`))) {
      return entry.access[role];
    }
  }
  return 'View';
}

export function canAccessRoute(role: UserRole, pathname: string): boolean {
  return getRouteAccessLevel(role, pathname) !== 'None';
}

export function canCreateBooking(role: UserRole): boolean {
  const bookingsAccess = PERMISSION_MATRIX.find((m) => m.module === 'Bookings')?.access[role];
  return bookingsAccess === 'Manage';
}

export function getDefaultRouteForRole(role: UserRole): string {
  switch (role) {
    case 'driver':
      return '/shipments';
    case 'customer':
      return '/bookings';
    case 'accountant':
      return '/billing';
    case 'dispatcher':
      return '/dispatch';
    default:
      return '/dashboard';
  }
}

