"use client";

import { useState } from "react";
import { Plus } from "lucide-react";

import CustomerFormDialog from "./customer-form-dialog";
import CustomerStatsCards from "./customer-stats";
import CustomerFilters from "./customer-filters";
import CustomerTable from "./customer-table";

import type { Customer, CustomerStatus } from "../types/customer.types";
import type { CustomerFormData } from "../schemas/customer.schema";

import { useCustomers } from "../hooks/use-customers";

export default function CustomerManagement() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<CustomerStatus | "All">("All");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [actionError, setActionError] = useState("");

  const {
    customers,
    filteredCustomers,
    stats,
    isLoading,
    loadError,
    addCustomer,
    updateCustomer,
    deleteCustomer,
  } = useCustomers({
    search,
    status: statusFilter,
  });

  function handleOpenAddDialog() {
    setSelectedCustomer(null);
    setActionError("");
    setIsModalOpen(true);
  }

  function handleEditCustomer(customer: Customer) {
    setSelectedCustomer(customer);
    setActionError("");
    setIsModalOpen(true);
  }

  function handleCloseDialog() {
    setIsModalOpen(false);
    setSelectedCustomer(null);
  }

  async function handleSubmitCustomer(
    data: CustomerFormData,
  ): Promise<string | null> {
    const result = selectedCustomer
      ? await updateCustomer(selectedCustomer.id, data)
      : await addCustomer(data);

    if (!result.success) {
      return result.error;
    }

    handleCloseDialog();
    return null;
  }

  async function handleDeleteCustomer(customer: Customer) {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${customer.name}? This action cannot be undone.`,
    );

    if (!confirmed) return;

    setActionError("");

    const result = await deleteCustomer(customer.id);

    if (!result.success) {
      setActionError(result.error ?? "Unable to delete customer.");
    }
  }

  return (
    <main className="min-h-screen min-w-0 bg-slate-50 p-5 md:p-8">
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm text-slate-500">Workspace / Customers</p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">
            Customers
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage and track your customer relationships.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAddDialog}
          disabled={isLoading}
          className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Plus size={18} />
          Add Customer
        </button>
      </header>

      {loadError && (
        <div role="alert" className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {loadError}
        </div>
      )}

      {actionError && (
        <div role="alert" className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {actionError}
        </div>
      )}

      <CustomerStatsCards stats={stats} />

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <CustomerFilters
          search={search}
          status={statusFilter}
          onSearchChange={setSearch}
          onStatusChange={setStatusFilter}
          resultCount={filteredCustomers.length}
          totalCount={customers.length}
        />

        {isLoading ? (
          <div className="p-10 text-center text-sm text-slate-500">
            Loading customers...
          </div>
        ) : (
          <CustomerTable
            customers={filteredCustomers}
            onEdit={handleEditCustomer}
            onDelete={handleDeleteCustomer}
          />
        )}
      </section>

      <CustomerFormDialog
        open={isModalOpen}
        customer={selectedCustomer}
        onClose={handleCloseDialog}
        onSubmit={handleSubmitCustomer}
      />
    </main>
  );
}