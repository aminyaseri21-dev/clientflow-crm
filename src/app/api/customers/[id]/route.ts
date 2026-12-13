import { NextResponse } from "next/server";

import { updateCustomerApiSchema } from "@/features/customers/schemas/customer-api.schema";
import { customerServerService } from "@/features/customers/services/customer.server-service";
import {
  handleApiError,
  validationError,
} from "@/lib/api/errors";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(
  _request: Request,
  context: RouteContext,
) {
  try {
    const { id } = await context.params;
    const customer = await customerServerService.getById(id);

    if (!customer) {
      return NextResponse.json(
        {
          error: "Customer not found.",
          code: "CUSTOMER_NOT_FOUND",
        },
        { status: 404 },
      );
    }

    return NextResponse.json({ data: customer });
  } catch (error) {
    return handleApiError(error, "GET /api/customers/[id]:");
  }
}

export async function PATCH(
  request: Request,
  context: RouteContext,
) {
  try {
    const { id } = await context.params;
    const body: unknown = await request.json();
    const validation = updateCustomerApiSchema.safeParse(body);

    if (!validation.success) {
      return validationError(validation.error);
    }

    const customer = await customerServerService.update(
      id,
      validation.data,
    );

    return NextResponse.json({ data: customer });
  } catch (error) {
    return handleApiError(error, "PATCH /api/customers/[id]:");
  }
}

export async function DELETE(
  _request: Request,
  context: RouteContext,
) {
  try {
    const { id } = await context.params;
    await customerServerService.delete(id);

    return NextResponse.json({ success: true });
  } catch (error) {
    return handleApiError(error, "DELETE /api/customers/[id]:");
  }
}