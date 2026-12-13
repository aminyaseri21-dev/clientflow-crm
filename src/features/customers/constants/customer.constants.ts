import type { CustomerStatus } from "../types/customer.types";

export const CUSTOMER_STATUSES = {
  ACTIVE: "Active",
  INACTIVE: "Inactive",
} as const satisfies Record<string, CustomerStatus>;

export const CUSTOMER_STATUS_OPTIONS = [
  { label: "All statuses", value: "All" },
  { label: "Active", value: CUSTOMER_STATUSES.ACTIVE },
  { label: "Inactive", value: CUSTOMER_STATUSES.INACTIVE },
] as const;

export const CUSTOMER_DEFAULT_STATUS: CustomerStatus = CUSTOMER_STATUSES.ACTIVE;

export const CUSTOMER_SEARCH_FIELDS = [
  "name",
  "company",
  "email",
  "phone",
] as const;
