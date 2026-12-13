import { beforeEach, describe, expect, it, vi } from "vitest";

const repositoryMocks = vi.hoisted(() => ({
  findAll: vi.fn(),
  findById: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  delete: vi.fn(),
}));

vi.mock("../repositories/customer.repository", () => ({
  customerRepository: repositoryMocks,
}));

import { customerServerService } from "./customer.server-service";
import type {
  CreateCustomerInput,
  UpdateCustomerInput,
} from "../types/customer.types";

describe("customerServerService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("getAll delegates to repository.findAll", async () => {
    repositoryMocks.findAll.mockResolvedValue([]);

    const result = await customerServerService.getAll();

    expect(repositoryMocks.findAll).toHaveBeenCalledOnce();
    expect(result).toEqual([]);
  });

  it("getById delegates the ID to repository.findById", async () => {
    repositoryMocks.findById.mockResolvedValue(null);

    const result = await customerServerService.getById("customer-1");

    expect(repositoryMocks.findById).toHaveBeenCalledWith("customer-1");
    expect(result).toBeNull();
  });

  it("create delegates customer data to repository.create", async () => {
    const data: CreateCustomerInput = {
      name: "John Doe",
      company: "Acme Inc",
      email: "john@example.com",
      phone: "123456789",
    };

    repositoryMocks.create.mockResolvedValue({ id: "customer-1", ...data });

    const result = await customerServerService.create(data);

    expect(repositoryMocks.create).toHaveBeenCalledWith(data);
    expect(result).toEqual({ id: "customer-1", ...data });
  });

  it("update delegates ID and data to repository.update", async () => {
    const data: UpdateCustomerInput = {
      status: "Inactive",
    };

    repositoryMocks.update.mockResolvedValue({
      id: "customer-1",
      status: "Inactive",
    });

    const result = await customerServerService.update("customer-1", data);

    expect(repositoryMocks.update).toHaveBeenCalledWith("customer-1", data);
    expect(result).toEqual({
      id: "customer-1",
      status: "Inactive",
    });
  });

  it("delete delegates the ID to repository.delete", async () => {
    repositoryMocks.delete.mockResolvedValue({ id: "customer-1" });

    const result = await customerServerService.delete("customer-1");

    expect(repositoryMocks.delete).toHaveBeenCalledWith("customer-1");
    expect(result).toEqual({ id: "customer-1" });
  });
});
