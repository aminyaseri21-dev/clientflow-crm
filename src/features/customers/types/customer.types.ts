export type CustomerStatus = "Active" | "Inactive";

export interface Customer {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  status: CustomerStatus;
  createdAt: Date;
  updatedAt: Date;
}

export type CreateCustomerInput = {
  name: string;
  company: string;
  email: string;
  phone: string;
};

export type UpdateCustomerInput = Partial<CreateCustomerInput> & {
  status?: CustomerStatus;
};

export interface CustomerFilters {
  search?: string;
  status?: CustomerStatus | "All";
}

export interface CustomerStats {
  total: number;
  active: number;
  inactive: number;
}