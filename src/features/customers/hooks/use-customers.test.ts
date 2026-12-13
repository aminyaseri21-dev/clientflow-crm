/** @vitest-environment jsdom */

import { afterEach, describe, expect, it, vi } from "vitest";
import { act, renderHook, waitFor } from "@testing-library/react";

import { useCustomers } from "./use-customers";
import type { Customer } from "../types/customer.types";
import type { CustomerFormData } from "../schemas/customer.schema";

const customer: Customer = {
  id: "customer-1",
  name: "John Doe",
  company: "Acme Inc",
  email: "john@example.com",
  phone: "123456789",
  status: "Active",
  createdAt: new Date("2026-01-01"),
  updatedAt: new Date("2026-01-01"),
};

const customerData: CustomerFormData = {
  name: "Jane Smith",
  company: "Beta Ltd",
  email: "jane@example.com",
  phone: "987654321",
};

function normalizeJson<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function jsonResponse(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function rejected(error: unknown) {
  return { reject: error };
}

function mockFetch(
  ...responses: Array<Response | ReturnType<typeof rejected>>
) {
  const fetchMock = vi.fn();

  for (const response of responses) {
    if ("reject" in response) {
      fetchMock.mockRejectedValueOnce(response.reject);
    } else {
      fetchMock.mockResolvedValueOnce(response);
    }
  }

  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("useCustomers", () => {
  it("loads customers when the hook mounts", async () => {
    const fetchMock = mockFetch(jsonResponse({ data: [customer] }));

    const { result } = renderHook(() => useCustomers());

    expect(result.current.isLoading).toBe(true);

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/customers",
      expect.objectContaining({
        method: "GET",
        cache: "no-store",
      }),
    );

    expect(normalizeJson(result.current.customers)).toEqual(
      normalizeJson([customer]),
    );
    expect(result.current.loadError).toBeNull();
  });

  it("handles initial loading errors", async () => {
    mockFetch(
      jsonResponse({ error: "Unable to load customers." }, 500),
    );

    const { result } = renderHook(() => useCustomers());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.loadError).toBe("Unable to load customers.");
    expect(result.current.customers).toEqual([]);
  });

  it("handles invalid JSON during initial loading", async () => {
    mockFetch(new Response("invalid json", { status: 500 }));

    const { result } = renderHook(() => useCustomers());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.loadError).toBe(
      "The server returned an invalid response.",
    );
  });

  it("handles a non-Error value during initial loading", async () => {
    mockFetch(rejected("unexpected failure"));

    const { result } = renderHook(() => useCustomers());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.loadError).toBe("Unable to load customers.");
  });

  it("aborts the initial request when the hook unmounts", () => {
    let requestSignal: AbortSignal | undefined;

    const fetchMock = vi.fn(
      (_url: string, options?: RequestInit) => {
        requestSignal = options?.signal as AbortSignal;

        return new Promise<Response>(() => {});
      },
    );

    vi.stubGlobal("fetch", fetchMock);

    const { unmount } = renderHook(() => useCustomers());

    expect(requestSignal?.aborted).toBe(false);

    unmount();

    expect(requestSignal?.aborted).toBe(true);
  });

  it("reloads customers when reload is called", async () => {
    const fetchMock = mockFetch(
      jsonResponse({ data: [customer] }),
      jsonResponse({ data: [] }),
    );

    const { result } = renderHook(() => useCustomers());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    await act(async () => {
      await result.current.reload();
    });

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(result.current.customers).toEqual([]);
    expect(result.current.loadError).toBeNull();
  });

  it("handles reload network errors", async () => {
    mockFetch(
      jsonResponse({ data: [customer] }),
      rejected(new Error("Network unavailable")),
    );

    const { result } = renderHook(() => useCustomers());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    await act(async () => {
      await result.current.reload();
    });

    expect(result.current.loadError).toBe("Network unavailable");
    expect(result.current.isLoading).toBe(false);
    expect(normalizeJson(result.current.customers)).toEqual(
      normalizeJson([customer]),
    );
  });

  it("uses the fallback error for an unsuccessful reload without an API error", async () => {
    mockFetch(
      jsonResponse({ data: [customer] }),
      jsonResponse({}, 500),
    );

    const { result } = renderHook(() => useCustomers());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    await act(async () => {
      await result.current.reload();
    });

    expect(result.current.loadError).toBe("Unable to load customers.");
  });

  it("adds a customer and updates the local state", async () => {
    const createdCustomer: Customer = {
      ...customer,
      ...customerData,
      id: "customer-2",
    };

    mockFetch(
      jsonResponse({ data: [customer] }),
      jsonResponse({ data: createdCustomer }, 201),
    );

    const { result } = renderHook(() => useCustomers());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    let operationResult;

    await act(async () => {
      operationResult = await result.current.addCustomer(customerData);
    });

    expect(operationResult).toEqual({
      success: true,
      error: null,
    });

    expect(normalizeJson(result.current.customers)).toEqual(
      normalizeJson([createdCustomer, customer]),
    );
  });

  it("returns an error when a create request fails", async () => {
    mockFetch(
      jsonResponse({ data: [customer] }),
      jsonResponse(
        { error: "A customer with this email already exists." },
        409,
      ),
    );

    const { result } = renderHook(() => useCustomers());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    let operationResult;

    await act(async () => {
      operationResult = await result.current.addCustomer(customerData);
    });

    expect(operationResult).toEqual({
      success: false,
      error: "A customer with this email already exists.",
    });

    expect(normalizeJson(result.current.customers)).toEqual(
      normalizeJson([customer]),
    );
  });

  it("handles a create response without customer data", async () => {
    mockFetch(
      jsonResponse({ data: [customer] }),
      jsonResponse({}, 201),
    );

    const { result } = renderHook(() => useCustomers());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    let operationResult;

    await act(async () => {
      operationResult = await result.current.addCustomer(customerData);
    });

    expect(operationResult).toEqual({
      success: false,
      error: "Unable to create customer.",
    });

    expect(result.current.customers).toHaveLength(1);
  });

  it("handles create network errors", async () => {
    mockFetch(
      jsonResponse({ data: [customer] }),
      rejected(new Error("Network failure")),
    );

    const { result } = renderHook(() => useCustomers());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    let operationResult;

    await act(async () => {
      operationResult = await result.current.addCustomer(customerData);
    });

    expect(operationResult).toEqual({
      success: false,
      error: "Network error. Please try again.",
    });

    expect(result.current.customers).toHaveLength(1);
  });

  it("handles invalid JSON in a create response", async () => {
    mockFetch(
      jsonResponse({ data: [customer] }),
      new Response("invalid json", { status: 500 }),
    );

    const { result } = renderHook(() => useCustomers());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    let operationResult;

    await act(async () => {
      operationResult = await result.current.addCustomer(customerData);
    });

    expect(operationResult).toEqual({
      success: false,
      error: "The server returned an invalid response.",
    });
  });

  it("updates a customer and replaces its local record", async () => {
    const updatedCustomer: Customer = {
      ...customer,
      name: "John Updated",
    };

    mockFetch(
      jsonResponse({ data: [customer] }),
      jsonResponse({ data: updatedCustomer }),
    );

    const { result } = renderHook(() => useCustomers());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    let operationResult;

    await act(async () => {
      operationResult = await result.current.updateCustomer(
        customer.id,
        { ...customerData, name: "John Updated" },
      );
    });

    expect(operationResult).toEqual({
      success: true,
      error: null,
    });

    expect(normalizeJson(result.current.customers)).toEqual(
      normalizeJson([updatedCustomer]),
    );
  });

  it("returns an error when an update request fails", async () => {
    mockFetch(
      jsonResponse({ data: [customer] }),
      jsonResponse({ error: "Customer not found." }, 404),
    );

    const { result } = renderHook(() => useCustomers());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    let operationResult;

    await act(async () => {
      operationResult = await result.current.updateCustomer(
        customer.id,
        customerData,
      );
    });

    expect(operationResult).toEqual({
      success: false,
      error: "Customer not found.",
    });

    expect(normalizeJson(result.current.customers)).toEqual(
      normalizeJson([customer]),
    );
  });

  it("handles an update response without customer data", async () => {
    mockFetch(
      jsonResponse({ data: [customer] }),
      jsonResponse({}, 200),
    );

    const { result } = renderHook(() => useCustomers());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    let operationResult;

    await act(async () => {
      operationResult = await result.current.updateCustomer(
        customer.id,
        customerData,
      );
    });

    expect(operationResult).toEqual({
      success: false,
      error: "Unable to update customer.",
    });
  });

  it("handles update network errors", async () => {
    mockFetch(
      jsonResponse({ data: [customer] }),
      rejected(new Error("Network failure")),
    );

    const { result } = renderHook(() => useCustomers());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    let operationResult;

    await act(async () => {
      operationResult = await result.current.updateCustomer(
        customer.id,
        customerData,
      );
    });

    expect(operationResult).toEqual({
      success: false,
      error: "Network error. Please try again.",
    });
  });

  it("deletes a customer from the local state", async () => {
    mockFetch(
      jsonResponse({ data: [customer] }),
      jsonResponse({ success: true }),
    );

    const { result } = renderHook(() => useCustomers());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    let operationResult;

    await act(async () => {
      operationResult = await result.current.deleteCustomer(customer.id);
    });

    expect(operationResult).toEqual({
      success: true,
      error: null,
    });

    expect(result.current.customers).toEqual([]);
  });

  it("returns an error when a delete request fails", async () => {
    mockFetch(
      jsonResponse({ data: [customer] }),
      jsonResponse({ error: "Customer not found." }, 404),
    );

    const { result } = renderHook(() => useCustomers());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    let operationResult;

    await act(async () => {
      operationResult = await result.current.deleteCustomer(customer.id);
    });

    expect(operationResult).toEqual({
      success: false,
      error: "Customer not found.",
    });

    expect(result.current.customers).toHaveLength(1);
  });

  it("uses a fallback error when delete fails without an API error", async () => {
    mockFetch(
      jsonResponse({ data: [customer] }),
      jsonResponse({}, 500),
    );

    const { result } = renderHook(() => useCustomers());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    let operationResult;

    await act(async () => {
      operationResult = await result.current.deleteCustomer(customer.id);
    });

    expect(operationResult).toEqual({
      success: false,
      error: "Unable to delete customer.",
    });
  });

  it("handles delete network errors", async () => {
    mockFetch(
      jsonResponse({ data: [customer] }),
      rejected(new Error("Network failure")),
    );

    const { result } = renderHook(() => useCustomers());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    let operationResult;

    await act(async () => {
      operationResult = await result.current.deleteCustomer(customer.id);
    });

    expect(operationResult).toEqual({
      success: false,
      error: "Network error. Please try again.",
    });

    expect(result.current.customers).toHaveLength(1);
  });

  it("filters customers and calculates statistics", async () => {
    mockFetch(
      jsonResponse({
        data: [
          customer,
          {
            ...customer,
            id: "customer-2",
            name: "Jane Smith",
            status: "Inactive",
          },
        ],
      }),
    );

    const { result } = renderHook(() =>
      useCustomers({ search: "john", status: "Active" }),
    );

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.filteredCustomers).toHaveLength(1);
    expect(result.current.filteredCustomers[0].name).toBe("John Doe");

    expect(result.current.stats).toEqual({
      total: 2,
      active: 1,
      inactive: 1,
    });
  });
});
