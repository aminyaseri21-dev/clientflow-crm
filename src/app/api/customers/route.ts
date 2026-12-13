import { NextResponse } from "next/server";

import { createCustomerApiSchema } from "@/features/customers/schemas/customer-api.schema";
import { customerServerService } from "@/features/customers/services/customer.server-service";
import {
  handleApiError,
  validationError,
} from "@/lib/api/errors";

export async function GET() {
  try {
    const customers = await customerServerService.getAll();

    return NextResponse.json({ data: customers });
  } catch (error) {
    return handleApiError(error, "GET /api/customers:");
  }
}

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    const validation = createCustomerApiSchema.safeParse(body);

    if (!validation.success) {
      return validationError(validation.error);
    }

    const customer = await customerServerService.create(validation.data);

    return NextResponse.json(
      { data: customer },
      { status: 201 },
    );
  } catch (error) {
    return handleApiError(error, "POST /api/customers:");
  }
}
