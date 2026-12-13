import { z } from "zod";
import { customerSchema } from "./customer.schema";

export const createCustomerApiSchema = customerSchema.strict();

export const updateCustomerApiSchema = customerSchema
  .partial()
  .extend({
    status: z.enum(["Active", "Inactive"]).optional(),
  })
  .strict()
  .refine(
    (data) => Object.keys(data).length > 0,
    { message: "At least one field must be provided." },
  );

export type CreateCustomerApiInput = z.infer<
  typeof createCustomerApiSchema
>;

export type UpdateCustomerApiInput = z.infer<
  typeof updateCustomerApiSchema
>;
