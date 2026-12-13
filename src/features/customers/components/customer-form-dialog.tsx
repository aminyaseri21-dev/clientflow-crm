"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { X } from "lucide-react";

import type { Customer } from "../types/customer.types";
import {
  customerSchema,
  type CustomerFormData,
} from "../schemas/customer.schema";

type CustomerFormDialogProps = {
  open: boolean;
  customer: Customer | null;
  onClose: () => void;
  onSubmit: (data: CustomerFormData) => Promise<string | null>;
};

const emptyValues: CustomerFormData = {
  name: "",
  company: "",
  email: "",
  phone: "",
};

const inputClass =
  "w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";

export default function CustomerFormDialog({
  open,
  customer,
  onClose,
  onSubmit,
}: CustomerFormDialogProps) {
  const [submitError, setSubmitError] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CustomerFormData>({
    resolver: zodResolver(customerSchema),
    defaultValues: emptyValues,
  });

  useEffect(() => {
    if (!open) return;

    reset(
      customer
        ? {
            name: customer.name,
            company: customer.company,
            email: customer.email,
            phone: customer.phone,
          }
        : emptyValues,
    );
  }, [open, customer, reset]);

  function handleClose() {
    setSubmitError("");
    onClose();
  }

  if (!open) return null;

  async function handleFormSubmit(data: CustomerFormData) {
    setSubmitError("");

    try {
      const error = await onSubmit(data);

      if (error) {
        setSubmitError(error);
        return;
      }

      reset(emptyValues);
    } catch {
      setSubmitError("Something went wrong. Please try again.");
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isSubmitting) {
          handleClose();
        }
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="customer-dialog-title"
        className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl"
      >
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2
              id="customer-dialog-title"
              className="text-lg font-bold text-slate-900"
            >
              {customer ? "Edit Customer" : "Add New Customer"}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {customer
                ? "Update the customer's contact information."
                : "Enter the customer's contact information."}
            </p>
          </div>

          <button
            type="button"
            onClick={handleClose}
            disabled={isSubmitting}
            aria-label="Close dialog"
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 disabled:opacity-50"
          >
            <X size={20} />
          </button>
        </div>

        <form
          onSubmit={handleSubmit(handleFormSubmit)}
          className="space-y-4"
          noValidate
        >
          <div>
            <label
              htmlFor="customer-name"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Full name
            </label>
            <input
              id="customer-name"
              {...register("name")}
              className={inputClass}
              placeholder="e.g. John Smith"
              autoFocus
            />
            {errors.name && (
              <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="customer-company"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Company
            </label>
            <input
              id="customer-company"
              {...register("company")}
              className={inputClass}
              placeholder="Company name"
            />
            {errors.company && (
              <p className="mt-1 text-xs text-red-600">
                {errors.company.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="customer-email"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Email address
            </label>
            <input
              id="customer-email"
              type="email"
              {...register("email")}
              className={inputClass}
              placeholder="john@example.com"
            />
            {errors.email && (
              <p className="mt-1 text-xs text-red-600">
                {errors.email.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="customer-phone"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Phone number
            </label>
            <input
              id="customer-phone"
              type="tel"
              {...register("phone")}
              className={inputClass}
              placeholder="+1 202 555 0100"
            />
            {errors.phone && (
              <p className="mt-1 text-xs text-red-600">
                {errors.phone.message}
              </p>
            )}
          </div>

          {submitError && (
            <p role="alert" className="text-sm text-red-600">
              {submitError}
            </p>
          )}

          <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={handleClose}
              disabled={isSubmitting}
              className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting
                ? "Saving..."
                : customer
                  ? "Save Changes"
                  : "Save Customer"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
