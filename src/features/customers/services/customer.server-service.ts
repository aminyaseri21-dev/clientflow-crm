import { customerRepository } from "../repositories/customer.repository";
import type {
  CreateCustomerInput,
  UpdateCustomerInput,
} from "../types/customer.types";

export const customerServerService = {
  getAll() {
    return customerRepository.findAll();
  },

  getById(id: string) {
    return customerRepository.findById(id);
  },

  create(data: CreateCustomerInput) {
    return customerRepository.create(data);
  },

  update(id: string, data: UpdateCustomerInput) {
    return customerRepository.update(id, data);
  },

  delete(id: string) {
    return customerRepository.delete(id);
  },
};