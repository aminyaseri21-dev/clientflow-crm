import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { ZodError } from "zod";

export function apiError(
  message: string,
  status: number,
  code: string,
  details?: unknown,
) {
  return NextResponse.json(
    {
      error: message,
      code,
      ...(details !== undefined ? { details } : {}),
    },
    { status },
  );
}

export function validationError(error: ZodError) {
  return apiError(
    "Validation failed.",
    400,
    "VALIDATION_ERROR",
    error.flatten().fieldErrors,
  );
}

export function handleApiError(error: unknown, context: string) {
  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2002"
  ) {
    return apiError(
      "A customer with this email already exists.",
      409,
      "DUPLICATE_EMAIL",
    );
  }

  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2025"
  ) {
    return apiError("Customer not found.", 404, "CUSTOMER_NOT_FOUND");
  }

  if (error instanceof SyntaxError) {
    return apiError("Invalid JSON request body.", 400, "INVALID_JSON");
  }

  console.error(context, error);

  return apiError(
    "An unexpected error occurred.",
    500,
    "INTERNAL_SERVER_ERROR",
  );
}
