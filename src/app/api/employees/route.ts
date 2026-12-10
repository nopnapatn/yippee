import { getEmployees } from "@/features/kudos/service";
import { handleRouteError, ok } from "@/lib/api-response";

export async function GET() {
  try {
    const employees = await getEmployees();
    return ok(employees);
  } catch (error) {
    return handleRouteError(error);
  }
}
