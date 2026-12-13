import { describe, expect, it } from "vitest";

import {
  filterCustomers,
  calculateCustomerStats,
  isCustomerEmailTaken,
} from "./customer.service";

import type { Customer } from "../types/customer.types";

const customers: Customer[] = [
  {
    id: "1",
    name: "John Doe",
    company: "Acme Inc",
    email: "john@example.com",
    phone: "123456789",
    status: "Active",
    createdAt: new Date("2026-01-01"),
    updatedAt: new Date("2026-01-01"),
  },
  {
    id: "2",
    name: "Jane Smith",
    company: "Beta Ltd",
    email: "jane@example.com",
    phone: "987654321",
    status: "Inactive",
    createdAt: new Date("2026-01-02"),
    updatedAt: new Date("2026-01-02"),
  },
];

describe("filterCustomers", () => {
  it("returns all customers when no filters are provided", () => {
    expect(filterCustomers(customers, {})).toEqual(customers);
  });

  it("filters customers by name without case sensitivity", () => {
    expect(filterCustomers(customers, { search: "JOHN" })).toEqual([
      customers[0],
    ]);
  });

  it("filters customers by company", () => {
    expect(filterCustomers(customers, { search: "beta" })).toEqual([
      customers[1],
    ]);
  });

  it("filters customers by email and phone", () => {
    expect(filterCustomers(customers, { search: "jane@example.com" })).toEqual([
      customers[1],
    ]);

    expect(filterCustomers(customers, { search: "987654321" })).toEqual([
      customers[1],
    ]);
  });

  it("trims search input", () => {
    expect(filterCustomers(customers, { search: "  john  " })).toEqual([
      customers[0],
    ]);
  });

  it("filters customers by status", () => {
    expect(filterCustomers(customers, { status: "Active" })).toEqual([
      customers[0],
    ]);
  });

  it("returns all customers when status is All", () => {
    expect(filterCustomers(customers, { status: "All" })).toEqual(customers);
  });

  it("combines search and status filters", () => {
    expect(
      filterCustomers(customers, {
        search: "jane",
        status: "Inactive",
      }),
    ).toEqual([customers[1]]);
  });
});

describe("calculateCustomerStats", () => {
  it("calculates total, active and inactive customers", () => {
    expect(calculateCustomerStats(customers)).toEqual({
      total: 2,
      active: 1,
      inactive: 1,
    });
  });

  it("returns zero counts for an empty list", () => {
    expect(calculateCustomerStats([])).toEqual({
      total: 0,
      active: 0,
      inactive: 0,
    });
  });
});

describe("isCustomerEmailTaken", () => {
  it("detects an existing email", () => {
    expect(
      isCustomerEmailTaken(customers, "john@example.com"),
    ).toBe(true);
  });

  it("compares emails without case sensitivity", () => {
    expect(
      isCustomerEmailTaken(customers, " JOHN@EXAMPLE.COM "),
    ).toBe(true);
  });

  it("returns false for an unused email", () => {
    expect(
      isCustomerEmailTaken(customers, "new@example.com"),
    ).toBe(false);
  });

  it("ignores the specified customer ID", () => {
    expect(
      isCustomerEmailTaken(customers, "john@example.com", "1"),
    ).toBe(false);
  });
});
