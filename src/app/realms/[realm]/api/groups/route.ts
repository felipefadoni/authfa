import { NextResponse } from "next/server";
import { authenticateClient, listProvisionGroups, ProvisionError } from "@/server/provision";

export async function GET(request: Request, context: { params: Promise<{ realm: string }> }) {
  const { realm } = await context.params;
  const host = request.headers.get("host") ?? "";

  try {
    const { realm: realmRecord } = await authenticateClient(realm, request.headers.get("authorization"), host);
    const groups = await listProvisionGroups(realmRecord);
    return NextResponse.json({ groups });
  } catch (error) {
    if (error instanceof ProvisionError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.status, headers: { "WWW-Authenticate": "Basic" } },
      );
    }
    throw error;
  }
}
