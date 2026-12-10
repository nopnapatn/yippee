import type { Employee, Kudos } from "@/features/kudos/types";
import type { CreateKudosPayload } from "@/features/kudos/schemas";

type ApiSuccess<T> = { success: true; data: T };
type ApiFailure = {
  success: false;
  error: { code: string; message: string };
};

async function parseResponse<T>(response: Response): Promise<T> {
  const payload = (await response.json()) as ApiSuccess<T> | ApiFailure;

  if (!payload.success) {
    throw new Error(payload.error.message);
  }

  return payload.data;
}

export async function fetchEmployees(): Promise<Employee[]> {
  const response = await fetch("/api/employees", { cache: "no-store" });
  return parseResponse<Employee[]>(response);
}

export async function fetchKudos(): Promise<Kudos[]> {
  const response = await fetch("/api/kudos", { cache: "no-store" });
  return parseResponse<Kudos[]>(response);
}

export async function createKudosRequest(
  payload: CreateKudosPayload,
): Promise<Kudos> {
  const response = await fetch("/api/kudos", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return parseResponse<Kudos>(response);
}

export async function celebrateKudosRequest(id: string): Promise<Kudos> {
  const response = await fetch(`/api/kudos/${id}/reaction`, {
    method: "POST",
  });
  return parseResponse<Kudos>(response);
}
