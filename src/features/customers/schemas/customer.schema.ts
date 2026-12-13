import { z } from "zod";

export const customerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must contain at least 2 characters.")
    .max(100, "Name cannot exceed 100 characters."),

  company: z
    .string()
    .trim()
    .min(2, "Company name must contain at least 2 characters.")
    .max(100, "Company name cannot exceed 100 characters."),

  email: z
    .string()
    .trim()
    .email("Please enter a valid email address.")
    .max(254, "Email cannot exceed 254 characters.")
    .transform((value) => value.toLowerCase()),

  phone: z
    .string()
    .trim()
    .min(7, "Phone number must contain at least 7 characters.")
    .max(20, "Phone number cannot exceed 20 characters."),
});

export type CustomerFormData = z.infer<typeof customerSchema>;