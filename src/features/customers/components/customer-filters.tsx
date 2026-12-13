import { Filter, Search } from "lucide-react";

import { CUSTOMER_STATUS_OPTIONS } from "../constants/customer.constants";
import type { CustomerStatus } from "../types/customer.types";

type CustomerFiltersProps = {
  search: string;
  status: CustomerStatus | "All";
  onSearchChange: (value: string) => void;
  onStatusChange: (value: CustomerStatus | "All") => void;
  resultCount: number;
  totalCount: number;
};

export default function CustomerFilters({
  search,
  status,
  onSearchChange,
  onStatusChange,
  resultCount,
  totalCount,
}: CustomerFiltersProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">
      <div>
        <h2 className="font-semibold text-slate-900">All Customers</h2>
        <p className="mt-1 text-sm text-slate-500">
          Showing {resultCount} of {totalCount} customers
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <div className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2">
          <Search size={16} className="text-slate-400" />

          <input
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search customers..."
            aria-label="Search customers"
            className="w-36 text-sm outline-none sm:w-48"
          />
        </div>

        <div className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2">
          <Filter size={16} className="text-slate-400" />

          <select
            value={status}
            onChange={(event) =>
              onStatusChange(event.target.value as CustomerStatus | "All")
            }
            aria-label="Filter by customer status"
            className="bg-transparent text-sm text-slate-600 outline-none"
          >
            {CUSTOMER_STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}