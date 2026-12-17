import "server-only";
import { NextResponse } from "next/server";
import type { ApiFieldErrors, ApiProblemDetails } from "@/domain/api-error";

export function jsonOk<T>(data: T, status = 200): NextResponse<T> {
  return NextResponse.json(data, { status });
}

export function jsonProblem(
  status: number,
  title: string,
  detail?: string,
  errors?: ApiFieldErrors,
): NextResponse<ApiProblemDetails> {
  const body: ApiProblemDetails = {
    title,
    status,
    ...(detail ? { detail } : {}),
    ...(errors ? { errors } : {}),
  };
  return NextResponse.json(body, { status });
}
