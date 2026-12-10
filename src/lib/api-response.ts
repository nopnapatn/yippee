import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { AppError, isAppError } from "@/lib/errors";

export type ApiSuccess<T> = {
  success: true;
  data: T;
};

export type ApiFailure = {
  success: false;
  error: {
    code: string;
    message: string;
  };
};

export function ok<T>(data: T, status = 200) {
  return NextResponse.json<ApiSuccess<T>>({ success: true, data }, { status });
}

export function fail(code: string, message: string, status: number) {
  return NextResponse.json<ApiFailure>(
    { success: false, error: { code, message } },
    { status },
  );
}

export function handleRouteError(error: unknown) {
  if (error instanceof ZodError) {
    const message = error.issues[0]?.message ?? "Invalid request";
    return fail("VALIDATION_ERROR", message, 400);
  }

  if (isAppError(error)) {
    return fail(error.code, error.message, error.status);
  }

  console.error("Unexpected API error");
  return fail("INTERNAL_ERROR", "Something went wrong", 500);
}

export function validationError(message = "Invalid request") {
  return new AppError("VALIDATION_ERROR", message, 400);
}
