export type Role = "CUSTOMER" | "ADMIN";
export type Tier = "YUTE" | "MONCAYO" | "ASFALTO";

// One item of the Customers table (docs/DATA_MODEL.md).
export interface Customer {
  customerId: string;
  name: string;
  email: string;
  role: Role;
  balance: number; // spendable points, expire after one year
  lifetimePoints: number; // never decreases, decides the tier
  createdAt: string; // ISO 8601 UTC
}

const MONCAYO_FROM = 2000;
const ASFALTO_FROM = 5000;

export function tierFor(lifetimePoints: number): Tier {
  if (lifetimePoints >= ASFALTO_FROM) return "ASFALTO";
  if (lifetimePoints >= MONCAYO_FROM) return "MONCAYO";
  return "YUTE";
}

export function customerTier(customer: Customer): Tier {
  return tierFor(customer.lifetimePoints);
}
