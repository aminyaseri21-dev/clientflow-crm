import { beforeEach, describe, expect, it, vi } from "vitest";

const prismaMocks = vi.hoisted(() => ({
  findMany: vi.fn(),
  findUnique: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  delete: vi.fn(),
}));

vi.mock("@/lib/prisma", () => ({
  prisma: {
    customer: prismaMocks,
  },
}));

import { customerRepository } from "./customer.repository";
import type {
  CreateCustomerInput,
  Customer,
  UpdateCustomerInput,
} from "../types/customer.types";

const customerRecord: Customer = {
  id: "customer-1",
  name: "John Doe",
  company: "Acme Inc",
  email: "john@example.com",
  phone: "123456789",
  status: "Active",
  createdAt: new Date("2026-01-01T10:00:00.000Z"),
  updatedAt: new Date("2026-01-01T10:00:00.000Z"),
};

describe("customerRepository", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("findAll returns customers ordered by creation date descending", async () => {
    prismaMocks.findMany.mockResolvedValue([customerRecord]);

    const result = await customerRepository.findAll();

    expect(prismaMocks.findMany).toHaveBeenCalledWith({
      orderBy: { createdAt: "desc" },
    });
    expect(result).toEqual([customerRecord]);
  });

  it("findById searches using the provided ID", async () => {
    prismaMocks.findUnique.mockResolvedValue(customerRecord);

    const result = await customerRepository.findById("customer-1");

    expect(prismaMocks.findUnique).toHaveBeenCalledWith({
      where: { id: "customer-1" },
    });
    expect(result).toEqual(customerRecord);
  });

  it("findByEmail selects only the customer ID", async () => {
    prismaMocks.findUnique.mockResolvedValue({ id: "customer-1" });

    const result = await customerRepository.findByEmail("john@example.com");

    expect(prismaMocks.findUnique).toHaveBeenCalledWith({
      where: { email: "john@example.com" },
      select: { id: true },
    });
    expect(result).toEqual({ id: "customer-1" });
  });

  it("create passes customer data to Prisma", async () => {
    const data: CreateCustomerInput = {
      name: "John Doe",
      company: "Acme Inc",
      email: "john@example.com",
      phone: "123456789",
    };

    prismaMocks.create.mockResolvedValue(customerRecord);

    const result = await customerRepository.create(data);

    expect(prismaMocks.create).toHaveBeenCalledWith({ data });
    expect(result).toEqual(customerRecord);
  });

  it("update passes ID and updated data to Prisma", async () => {
    const data: UpdateCustomerInput = {
      name: "John Updated",
      status: "Inactive",
    };

    prismaMocks.update.mockResolvedValue({
      ...customerRecord,
      ...data,
    });

    const result = await customerRepository.update("customer-1", data);

    expect(prismaMocks.update).toHaveBeenCalledWith({
      where: { id: "customer-1" },
      data,
    });
    expect(result.name).toBe("John Updated");
    expect(result.status).toBe("Inactive");
  });

  it("delete removes the customer using the provided ID", async () => {
    prismaMocks.delete.mockResolvedValue(customerRecord);

    const result = await customerRepository.delete("customer-1");

    expect(prismaMocks.delete).toHaveBeenCalledWith({
      where: { id: "customer-1" },
    });
    expect(result).toEqual(customerRecord);
  });
});
