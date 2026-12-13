"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import type {
  Customer,
  CustomerFilters,
  CustomerStats,
} from "../types/customer.types";
import type { CustomerFormData } from "../schemas/customer.schema";

import {
  calculateCustomerStats,
  filterCustomers,
} from "../services/customer.service";

type OperationResult = {
  success: boolean;
  error: string | null;
};

type ApiResponse<T> = {
  data?: T;
  error?: string;
};

async function readResponse<T>(response: Response): Promise<ApiResponse<T>> {
  try {
    return (await response.json()) as ApiResponse<T>;
  } catch {
    return { error: "The server returned an invalid response." };
  }
}

export function useCustomers(filters: CustomerFilters = {}) {
  const search = filters.search;
  const status = filters.status;

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const loadCustomers = useCallback(async (signal?: AbortSignal) => {
    setIsLoading(true);
    setLoadError(null);

    try {
      const response = await fetch("/api/customers", {
        method: "GET",
        cache: "no-store",
        signal,
      });

      const result = await readResponse<Customer[]>(response);

      if (!response.ok || !result.data) {
        throw new Error(result.error ?? "Unable to load customers.");
      }

      setCustomers(result.data);
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return;

      setLoadError(
        error instanceof Error ? error.message : "Unable to load customers.",
      );
    } finally {
      if (!signal?.aborted) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function initialLoad() {
      try {
        const response = await fetch("/api/customers", {
          method: "GET",
          cache: "no-store",
          signal: controller.signal,
        });

        const result = await readResponse<Customer[]>(response);

        if (!response.ok || !result.data) {
          throw new Error(result.error ?? "Unable to load customers.");
        }

        if (active) {
          setCustomers(result.data);
        }
      } catch (error) {
        if (
          active &&
          !(error instanceof Error && error.name === "AbortError")
        ) {
          setLoadError(
            error instanceof Error
              ? error.message
              : "Unable to load customers.",
          );
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    void initialLoad();

    return () => {
      active = false;
      controller.abort();
    };
  }, []);

  const filteredCustomers = useMemo(
    () => filterCustomers(customers, { search, status }),
    [customers, search, status],
  );

  const stats: CustomerStats = useMemo(
    () => calculateCustomerStats(customers),
    [customers],
  );

  async function addCustomer(data: CustomerFormData): Promise<OperationResult> {
    try {
      const response = await fetch("/api/customers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const result = await readResponse<Customer>(response);

      if (!response.ok || !result.data) {
        return {
          success: false,
          error: result.error ?? "Unable to create customer.",
        };
      }

      setCustomers((current) => [result.data!, ...current]);

      return { success: true, error: null };
    } catch {
      return {
        success: false,
        error: "Network error. Please try again.",
      };
    }
  }

  async function updateCustomer(
    customerId: string,
    data: CustomerFormData,
  ): Promise<OperationResult> {
    try {
      const response = await fetch(
        `/api/customers/${encodeURIComponent(customerId)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        },
      );

      const result = await readResponse<Customer>(response);

      if (!response.ok || !result.data) {
        return {
          success: false,
          error: result.error ?? "Unable to update customer.",
        };
      }

      setCustomers((current) =>
        current.map((customer) =>
          customer.id === customerId ? result.data! : customer,
        ),
      );

      return { success: true, error: null };
    } catch {
      return {
        success: false,
        error: "Network error. Please try again.",
      };
    }
  }

  async function deleteCustomer(customerId: string): Promise<OperationResult> {
    try {
      const response = await fetch(
        `/api/customers/${encodeURIComponent(customerId)}`,
        {
          method: "DELETE",
        },
      );

      const result = await readResponse<never>(response);

      if (!response.ok) {
        return {
          success: false,
          error: result.error ?? "Unable to delete customer.",
        };
      }

      setCustomers((current) =>
        current.filter((customer) => customer.id !== customerId),
      );

      return { success: true, error: null };
    } catch {
      return {
        success: false,
        error: "Network error. Please try again.",
      };
    }
  }

  return {
    customers,
    filteredCustomers,
    stats,
    isLoading,
    loadError,
    reload: loadCustomers,
    addCustomer,
    updateCustomer,
    deleteCustomer,
  };
}
