import { addSubmission } from "@/lib/demo";
import { project, submission, validate } from "@/lib/intake";

const result = (status: number) =>
  Response.json({ ok: status === 200 }, { status, headers: { "Cache-Control": "no-store" } });

export async function POST(request: Request) {
  if (request.headers.get("content-type")?.split(";")[0].trim() !== "application/json") return result(415);
  if (Number(request.headers.get("content-length")) > 16384) return result(413);
  const input = submission.safeParse(await request.json().catch(() => null));
  if (!input.success) return result(400);

  const { fields, id, simulateFailure } = input.data;
  if (Object.keys(validate(fields)).length) return result(422);
  if (simulateFailure) return result(503);
  try {
    addSubmission(id, project(fields));
    return result(200);
  } catch {
    return result(503);
  }
}
