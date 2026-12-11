import "server-only";

import { getDb } from "@/server/db";
import {
  DomainError,
  findRealmByName,
  getClientByClientId,
  parseJsonList,
  type ClientRecord,
  type RealmRecord,
  type UserRecord,
} from "@/server/directory";
import { hashPassword, safeEqual } from "@/server/passwords";
import { ready } from "@/server/schema";

export class ProvisionError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

export type ProvisionedUser = {
  id: string;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  enabled: boolean;
  created: boolean;
  group: { id: string; name: string };
};

function requestOrigin(value: string) {
  try {
    return new URL(value).origin;
  } catch {
    return "";
  }
}

function hostMatches(client: ClientRecord, host: string) {
  const allowed = parseJsonList(client.web_origins);
  const origin = requestOrigin(host);
  return Boolean(host) && (allowed.includes(host) || (origin !== "" && allowed.includes(origin)));
}

export function readBasicAuth(header: string | null) {
  if (!header?.startsWith("Basic ")) return null;
  let decoded = "";
  try {
    decoded = Buffer.from(header.slice(6), "base64").toString("utf8");
  } catch {
    return null;
  }
  const separator = decoded.indexOf(":");
  if (separator < 0) return null;
  const clientId = decodeURIComponent(decoded.slice(0, separator));
  const clientSecret = decodeURIComponent(decoded.slice(separator + 1));
  if (!clientId || !clientSecret) return null;
  return { clientId, clientSecret };
}

export async function authenticateClient(realmName: string, authorization: string | null, host: string) {
  await ready();
  const realm = await findRealmByName(realmName);
  if (!realm) throw new ProvisionError(404, "Realm não encontrado.");

  const credentials = readBasicAuth(authorization);
  if (!credentials) throw new ProvisionError(401, "Informe o Client ID e o Segredo em Basic Auth.");

  const client = await getClientByClientId(realm.id, credentials.clientId);
  if (!client || !client.enabled || client.public_client) {
    throw new ProvisionError(401, "Cliente inválido.");
  }
  if (!client.secret || !safeEqual(credentials.clientSecret, client.secret)) {
    throw new ProvisionError(401, "Segredo do cliente inválido.");
  }
  if (!hostMatches(client, host)) {
    throw new ProvisionError(403, "O Host não está nas URLs permitidas deste cliente.");
  }

  return { realm, client };
}

export async function listProvisionGroups(realm: RealmRecord) {
  const groups = (await getDb()("groups")
    .where({ realm_id: realm.id })
    .orderBy("name")
    .select("id", "name", "description")) as { id: string; name: string; description: string }[];

  return groups.map((group) => ({
    id: group.id,
    name: group.name,
    description: group.description,
  }));
}

export async function provisionUser(input: {
  realm: RealmRecord;
  client: ClientRecord;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  password: string;
  enabled: boolean;
  groupId: string;
  ip: string;
}): Promise<ProvisionedUser> {
  const passwordHash = await hashPassword(input.password);
  const now = new Date().toISOString();
  const id = crypto.randomUUID();

  const saved = await getDb().transaction(async (trx) => {
    const group = (await trx("groups").where({ id: input.groupId, realm_id: input.realm.id }).first()) as
      | { id: string; name: string }
      | undefined;
    if (!group) throw new ProvisionError(400, "Grupo não encontrado neste realm.");

    const existing = (await trx("users")
      .where({ realm_id: input.realm.id, username: input.username })
      .first()) as UserRecord | undefined;

    if (!existing) {
      await trx("users").insert({
        id,
        realm_id: input.realm.id,
        username: input.username,
        email: input.email,
        first_name: input.firstName,
        last_name: input.lastName,
        enabled: input.enabled ? 1 : 0,
        email_verified: 0,
        password_temporary: 0,
        password_hash: passwordHash,
        last_login_at: null,
        created_at: now,
        updated_at: now,
      });
      await trx("user_groups").insert({ user_id: id, group_id: group.id });
      await trx("events").insert({
        id: crypto.randomUUID(),
        realm_id: input.realm.id,
        type: "USER_CREATED",
        user_id: null,
        details: `${input.username} via ${input.client.client_id}`,
        ip: input.ip,
        created_at: now,
      });
      return { id, created: true, group };
    }

    const adminRole = await trx("roles")
      .join("user_roles", "roles.id", "user_roles.role_id")
      .where("user_roles.user_id", existing.id)
      .whereIn("roles.name", ["admin", "realm-admin"])
      .first();
    if (adminRole) throw new DomainError("Esse usuário administra o realm e não pode ser alterado por um cliente.");

    await trx("users").where({ id: existing.id }).update({
      email: input.email,
      first_name: input.firstName,
      last_name: input.lastName,
      enabled: input.enabled ? 1 : 0,
      password_hash: passwordHash,
      password_temporary: 0,
      updated_at: now,
    });
    await trx("user_groups").where({ user_id: existing.id }).delete();
    await trx("user_groups").insert({ user_id: existing.id, group_id: group.id });
    await trx("events").insert({
      id: crypto.randomUUID(),
      realm_id: input.realm.id,
      type: "USER_UPDATED",
      user_id: existing.id,
      details: `${existing.username} via ${input.client.client_id}`,
      ip: input.ip,
      created_at: now,
    });

    return { id: existing.id, created: false, group };
  });

  return {
    id: saved.id,
    username: input.username,
    email: input.email,
    firstName: input.firstName,
    lastName: input.lastName,
    enabled: input.enabled,
    created: saved.created,
    group: saved.group,
  };
}
