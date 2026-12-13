import { beforeEach, describe, expect, it, vi } from "vitest";
import { Prisma } from "@prisma/client";

const mocks = vi.hoisted(() => ({
  service: {
    getAll: vi.fn(),
    getById: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  },
}));

vi.mock("@/features/customers/services/customer.server-service", () => ({
  customerServerService: mocks.service,
}));

import {
  GET as getCustomers,
  POST as createCustomer,
} from "@/app/api/customers/route";

import {
  GET as getCustomerById,
  PATCH as updateCustomer,
  DELETE as deleteCustomer,
} from "@/app/api/customers/[id]/route";

const validCustomer = {
  name: "John Smith",
  company: "Acme Inc",
  email: "john@example.com",
  phone: "09123456789",
};

const customerRecord = {
  id: "customer-123",
  ...validCustomer,
  status: "Active",
  createdAt: new Date("2026-01-01T10:00:00.000Z"),
  updatedAt: new Date("2026-01-01T10:00:00.000Z"),
};

function createRequest(
  method: string,
  body?: unknown,
): Request {
  return new Request("http://localhost/api/customers", {
    method,
    headers: {
      "Content-Type": "application/json",
    },
    ...(body !== undefined
      ? { body: JSON.stringify(body) }
      : {}),
  });
}

function createRouteContext(id = "customer-123") {
  return {
    params: Promise.resolve({ id }),
  };
}

function prismaError(code: "P2002" | "P2025") {
  return new Prisma.PrismaClientKnownRequestError(
    "Prisma test error",
    {
      code,
      clientVersion: "6.19.1",
    },
  );
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("Customers collection API", () => {
  it("GET returns all customers", async () => {
    mocks.service.getAll.mockResolvedValue([customerRecord]);

    const response = await getCustomers();
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.data).toEqual([JSON.parse(JSON.stringify(customerRecord))]);
    expect(mocks.service.getAll).toHaveBeenCalledOnce();
  });

  it("POST creates a customer", async () => {
    mocks.service.create.mockResolvedValue(customerRecord);

    const response = await createCustomer(
      createRequest("POST", validCustomer),
    );
    const body = await response.json();

    expect(response.status).toBe(201);
    expect(body.data).toEqual(JSON.parse(JSON.stringify(customerRecord)));
    expect(mocks.service.create).toHaveBeenCalledWith(validCustomer);
  });

  it("POST rejects invalid customer data", async () => {
    const response = await createCustomer(
      createRequest("POST", {
        ...validCustomer,
        email: "invalid-email",
      }),
    );
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.code).toBe("VALIDATION_ERROR");
    expect(mocks.service.create).not.toHaveBeenCalled();
  });

  it("POST rejects malformed JSON", async () => {
    const request = new Request("http://localhost/api/customers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{invalid-json",
    });

    const response = await createCustomer(request);
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.code).toBe("INVALID_JSON");
    expect(mocks.service.create).not.toHaveBeenCalled();
  });

  it("POST returns 409 when email already exists", async () => {
    mocks.service.create.mockRejectedValue(prismaError("P2002"));

    const response = await createCustomer(
      createRequest("POST", validCustomer),
    );
    const body = await response.json();

    expect(response.status).toBe(409);
    expect(body.code).toBe("DUPLICATE_EMAIL");
  });
});

describe("Customer by ID API", () => {
  it("GET returns a customer by ID", async () => {
    mocks.service.getById.mockResolvedValue(customerRecord);

    const response = await getCustomerById(
      new Request("http://localhost/api/customers/customer-123"),
      createRouteContext(),
    );
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.data).toEqual(JSON.parse(JSON.stringify(customerRecord)));
    expect(mocks.service.getById).toHaveBeenCalledWith("customer-123");
  });

  it("GET returns 404 when customer does not exist", async () => {
    mocks.service.getById.mockResolvedValue(null);

    const response = await getCustomerById(
      new Request("http://localhost/api/customers/missing"),
      createRouteContext("missing"),
    );
    const body = await response.json();

    expect(response.status).toBe(404);
    expect(body.code).toBe("CUSTOMER_NOT_FOUND");
  });

  it("PATCH updates a customer", async () => {
    const updatedCustomer = {
      ...customerRecord,
      name: "Jane Smith",
    };

    mocks.service.update.mockResolvedValue(updatedCustomer);

    const response = await updateCustomer(
      createRequest("PATCH", { name: "Jane Smith" }),
      createRouteContext(),
    );
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.data.name).toBe("Jane Smith");
    expect(mocks.service.update).toHaveBeenCalledWith(
      "customer-123",
      { name: "Jane Smith" },
    );
  });

  it("PATCH rejects an empty update", async () => {
    const response = await updateCustomer(
      createRequest("PATCH", {}),
      createRouteContext(),
    );
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.code).toBe("VALIDATION_ERROR");
    expect(mocks.service.update).not.toHaveBeenCalled();
  });

  it("DELETE removes a customer", async () => {
    mocks.service.delete.mockResolvedValue(customerRecord);

    const response = await deleteCustomer(
      new Request("http://localhost/api/customers/customer-123", {
        method: "DELETE",
      }),
      createRouteContext(),
    );
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.success).toBe(true);
    expect(mocks.service.delete).toHaveBeenCalledWith("customer-123");
  });

  it("DELETE returns 404 when customer does not exist", async () => {
    mocks.service.delete.mockRejectedValue(prismaError("P2025"));

    const response = await deleteCustomer(
      new Request("http://localhost/api/customers/missing", {
        method: "DELETE",
      }),
      createRouteContext("missing"),
    );
    const body = await response.json();

    expect(response.status).toBe(404);
    expect(body.code).toBe("CUSTOMER_NOT_FOUND");
  });

  it("returns 500 for unexpected server errors", async () => {
    mocks.service.getAll.mockRejectedValue(
      new Error("Unexpected test error"),
    );

    const consoleSpy = vi
      .spyOn(console, "error")
      .mockImplementation(() => {});

    const response = await getCustomers();
    const body = await response.json();

    expect(response.status).toBe(500);
    expect(body.code).toBe("INTERNAL_SERVER_ERROR");

    consoleSpy.mockRestore();
  });
});


describe("Customer API unexpected errors", () => {
  it("GET by ID returns 500 when service fails", async () => {
    mocks.service.getById.mockRejectedValue(
      new Error("Unexpected database error"),
    );

    const consoleSpy = vi
      .spyOn(console, "error")
      .mockImplementation(() => {});

    const response = await getCustomerById(
      new Request("http://localhost/api/customers/customer-123"),
      createRouteContext(),
    );

    expect(response.status).toBe(500);
    expect((await response.json()).code).toBe("INTERNAL_SERVER_ERROR");
    expect(consoleSpy).toHaveBeenCalledOnce();
  });

  it("PATCH returns 500 when service fails", async () => {
    mocks.service.update.mockRejectedValue(
      new Error("Unexpected database error"),
    );

    const consoleSpy = vi
      .spyOn(console, "error")
      .mockImplementation(() => {});

    const response = await updateCustomer(
      createRequest("PATCH", { name: "Jane Smith" }),
      createRouteContext(),
    );

    expect(response.status).toBe(500);
    expect((await response.json()).code).toBe("INTERNAL_SERVER_ERROR");
    expect(consoleSpy).toHaveBeenCalledOnce();
  });
});
