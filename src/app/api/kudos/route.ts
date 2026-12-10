import { createKudos, getKudos } from "@/features/kudos/service";
import { fail, handleRouteError, ok } from "@/lib/api-response";

export async function GET() {
  try {
    const kudos = await getKudos();
    return ok(kudos);
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(request: Request) {
  try {
    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return fail("VALIDATION_ERROR", "Invalid request", 400);
    }

    const kudos = await createKudos(body);
    return ok(kudos, 201);
  } catch (error) {
    return handleRouteError(error);
  }
}
