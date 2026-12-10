import { celebrateKudos } from "@/features/kudos/service";
import { handleRouteError, ok } from "@/lib/api-response";

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const kudos = await celebrateKudos(id);
    return ok(kudos);
  } catch (error) {
    return handleRouteError(error);
  }
}
