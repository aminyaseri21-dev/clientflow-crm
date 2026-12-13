import { describe, expect, it } from "vitest";

import { customerSchema } from "./customer.schema";
import {
  createCustomerApiSchema,
  updateCustomerApiSchema,
} from "./customer-api.schema";

const validCustomer = {
  name: "John Smith",
  company: "Acme Inc",
  email: "JOHN@EXAMPLE.COM",
  phone: "09123456789",
};

describe("customerSchema", () => {
  it("accepts valid customer data", () => {
    const result = customerSchema.safeParse(validCustomer);

    expect(result.success).toBe(true);
  });

  it("trims text fields and normalizes email", () => {
    const result = customerSchema.safeParse({
      name: "  John Smith  ",
      company: "  Acme Inc  ",
      email: "  JOHN@EXAMPLE.COM  ",
      phone: "  09123456789  ",
    });

    expect(result.success).toBe(true);

    if (result.success) {
      expect(result.data.name).toBe("John Smith");
      expect(result.data.company).toBe("Acme Inc");
      expect(result.data.email).toBe("john@example.com");
      expect(result.data.phone).toBe("09123456789");
    }
  });

  it("rejects an invalid email", () => {
    const result = customerSchema.safeParse({
      ...validCustomer,
      email: "invalid-email",
    });

    expect(result.success).toBe(false);
  });

  it("rejects a name shorter than two characters", () => {
    const result = customerSchema.safeParse({
      ...validCustomer,
      name: "A",
    });

    expect(result.success).toBe(false);
  });
});

describe("createCustomerApiSchema", () => {
  it("accepts valid customer creation data", () => {
    expect(createCustomerApiSchema.safeParse(validCustomer).success).toBe(true);
  });

  it("rejects unknown fields", () => {
    const result = createCustomerApiSchema.safeParse({
      ...validCustomer,
      unexpectedField: "value",
    });

    expect(result.success).toBe(false);
  });
});

describe("updateCustomerApiSchema", () => {
  it("accepts a partial customer update", () => {
    const result = updateCustomerApiSchema.safeParse({
      name: "Jane Smith",
    });

    expect(result.success).toBe(true);
  });

  it("accepts a status-only update", () => {
    const result = updateCustomerApiSchema.safeParse({
      status: "Inactive",
    });

    expect(result.success).toBe(true);
  });

  it("rejects an empty update", () => {
    const result = updateCustomerApiSchema.safeParse({});

    expect(result.success).toBe(false);
  });

  it("rejects an invalid status", () => {
    const result = updateCustomerApiSchema.safeParse({
      status: "Pending",
    });

    expect(result.success).toBe(false);
  });
});
