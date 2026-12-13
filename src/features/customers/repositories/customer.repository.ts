import { prisma } from "@/lib/prisma";
import type {
  CreateCustomerInput,
  UpdateCustomerInput,
} from "../types/customer.types";

export const customerRepository = {
  findAll() {
    return prisma.customer.findMany({
      orderBy: { createdAt: "desc" },
    });
  },

  findById(id: string) {
    return prisma.customer.findUnique({
      where: { id },
    });
  },

  findByEmail(email: string) {
    return prisma.customer.findUnique({
      where: { email },
      select: { id: true },
    });
  },

  create(data: CreateCustomerInput) {
    return prisma.customer.create({
      data,
    });
  },

  update(id: string, data: UpdateCustomerInput) {
    return prisma.customer.update({
      where: { id },
      data,
    });
  },

  delete(id: string) {
    return prisma.customer.delete({
      where: { id },
    });
  },
};