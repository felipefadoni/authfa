import { NextResponse } from "next/server";
import { z } from "zod";
import { DomainError } from "@/server/directory";
import { authenticateClient, ProvisionError, provisionUser } from "@/server/provision";

const userPayload = z.object({
  username: z.string().regex(/^[a-zA-Z0-9._-]{2,64}$/, "Use letras, números, ponto, _ ou -."),
  email: z.email("E-mail inválido."),
  firstName: z.string().trim().min(1).max(80),
  lastName: z.string().trim().min(1).max(80),
  password: z.string().min(8, "A senha precisa de 8 caracteres.").max(128),
  groupId: z.uuid("Informe o id de um grupo."),
  enabled: z.boolean().optional(),
  attributes: z.record(z.string(), z.string().max(500)).optional(),
});

function requestIp(request: Request) {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";
}

function failure(status: number, message: string) {
  return NextResponse.json({ error: message }, { status, headers: { "WWW-Authenticate": "Basic" } });
}

export async function POST(request: Request, context: { params: Promise<{ realm: string }> }) {
  const { realm } = await context.params;
  const host = request.headers.get("host") ?? "";

  let clientAuth: Awaited<ReturnType<typeof authenticateClient>>;
  try {
    clientAuth = await authenticateClient(realm, request.headers.get("authorization"), host);
  } catch (error) {
    if (error instanceof ProvisionError) return failure(error.status, error.message);
    throw error;
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return failure(400, "O corpo precisa ser JSON.");
  }

  const parsed = userPayload.safeParse(body);
  if (!parsed.success) return failure(400, parsed.error.issues[0]?.message ?? "Dados inválidos.");

  try {
    const user = await provisionUser({
      realm: clientAuth.realm,
      client: clientAuth.client,
      username: parsed.data.username,
      email: parsed.data.email,
      firstName: parsed.data.firstName,
      lastName: parsed.data.lastName,
      password: parsed.data.password,
      enabled: parsed.data.enabled ?? true,
      groupId: parsed.data.groupId,
      attributes: parsed.data.attributes ?? {},
      ip: requestIp(request),
    });
    return NextResponse.json(user, { status: user.created ? 201 : 200 });
  } catch (error) {
    if (error instanceof ProvisionError) return failure(error.status, error.message);
    if (error instanceof DomainError) return failure(409, error.message);
    throw error;
  }
}
