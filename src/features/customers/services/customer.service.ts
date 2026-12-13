import type {
  Customer,
  CustomerFilters,
  CustomerStats,
} from "../types/customer.types";

export function filterCustomers(
  customers: Customer[],
  filters: CustomerFilters,
): Customer[] {
  const search = filters.search?.trim().toLowerCase() ?? "";

  return customers.filter((customer) => {
    const matchesSearch =
      !search ||
      [
        customer.name,
        customer.company,
        customer.email,
        customer.phone,
      ].some((value) => value.toLowerCase().includes(search));

    const matchesStatus =
      !filters.status ||
      filters.status === "All" ||
      customer.status === filters.status;

    return matchesSearch && matchesStatus;
  });
}

export function calculateCustomerStats(
  customers: Customer[],
): CustomerStats {
  const active = customers.filter(
    (customer) => customer.status === "Active",
  ).length;

  return {
    total: customers.length,
    active,
    inactive: customers.length - active,
  };
}

export function isCustomerEmailTaken(
  customers: Customer[],
  email: string,
  excludeCustomerId?: string,
): boolean {
  const normalizedEmail = email.trim().toLowerCase();

  return customers.some(
    (customer) =>
      customer.id !== excludeCustomerId &&
      customer.email.toLowerCase() === normalizedEmail,
  );
}