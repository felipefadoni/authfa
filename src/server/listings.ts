import "server-only";

import type { Knex } from "knex";
import { paginationFor, type ListQuery, type Paginated } from "@/lib/pagination";
import { getDb } from "@/server/db";
import type { ClientRecord, GroupRecord, RoleRecord, UserAttributeRecord, UserRecord } from "@/server/directory";
import { ready } from "@/server/schema";

type Member = { id: string; first_name: string; last_name: string; username: string };
type SessionRow = Member & { created_at: string; expires_at: string; ip: string; user_agent: string };
type EventRow = { id: string; type: string; details: string; ip: string; created_at: string; username: string | null; first_name: string | null; last_name: string | null };

function search(builder: Knex.QueryBuilder, columns: string[], q: string) {
  if (!q) return;
  const term = `%${q.replace(/[\\%_]/g, "")}%`;
  builder.andWhere((where) => {
    for (const column of columns) where.orWhereILike(column, term);
  });
}

async function paginate<T>(builder: Knex.QueryBuilder, query: ListQuery, columns: string[], order: string, direction: "asc" | "desc" = "asc"): Promise<Paginated<T>> {
  const count = await builder.clone().count({ total: "*" }).first();
  const pagination = paginationFor(Number(count?.total ?? 0), query.page);
  const rows = await builder.clone().select(columns).orderBy(order, direction).orderBy(columns[0], "asc")
    .limit(pagination.pageSize).offset((pagination.page - 1) * pagination.pageSize);
  return { ...pagination, rows: rows as T[] };
}

export async function listUsersPage(realmId: string, query: ListQuery) {
  await ready();
  const db = getDb();
  const builder = db("users").where({ realm_id: realmId });
  search(builder, ["username", "email", "first_name", "last_name"], query.q);
  if (query.filter === "active") builder.andWhere("enabled", 1);
  if (query.filter === "inactive") builder.andWhere("enabled", 0);
  if (query.filter === "temporary") builder.andWhere("password_temporary", 1);
  const result = await paginate<Omit<UserRecord, "password_hash">>(builder, query,
    ["id", "realm_id", "username", "email", "first_name", "last_name", "enabled", "email_verified", "password_temporary", "last_login_at", "created_at", "updated_at"], "last_login_at", "desc");
  const links = await db("user_roles").join("roles", "roles.id", "user_roles.role_id")
    .where("roles.realm_id", realmId).whereIn("user_roles.user_id", result.rows.map((row) => row.id))
    .select("user_roles.user_id", "roles.name");
  return { ...result, rows: result.rows.map((row) => ({ ...row, roles: links.filter((link) => link.user_id === row.id).map((link) => String(link.name)) })) };
}

export async function listClientsPage(realmId: string, query: ListQuery) {
  await ready();
  const builder = getDb()("clients").where({ realm_id: realmId });
  search(builder, ["name", "client_id", "description"], query.q);
  if (query.filter === "public") builder.andWhere("public_client", 1);
  if (query.filter === "confidential") builder.andWhere("public_client", 0);
  if (query.filter === "active") builder.andWhere("enabled", 1);
  if (query.filter === "inactive") builder.andWhere("enabled", 0);
  return paginate<Pick<ClientRecord, "id" | "name" | "client_id" | "created_at" | "public_client">>(builder, query,
    ["id", "name", "client_id", "created_at", "public_client"], "name");
}

export async function listMembershipPage(realmId: string, query: ListQuery, kind: "roles" | "groups") {
  await ready();
  const db = getDb();
  const builder = db(kind).where({ realm_id: realmId });
  search(builder, ["name", "description"], query.q);
  const result = await paginate<RoleRecord | GroupRecord>(builder, query, ["id", "realm_id", "name", "description", "created_at"], "name");
  const table = kind === "roles" ? "user_roles" : "user_groups";
  const key = kind === "roles" ? "role_id" : "group_id";
  const members = await db(table).join("users", "users.id", `${table}.user_id`)
    .where("users.realm_id", realmId).whereIn(`${table}.${key}`, result.rows.map((row) => row.id))
    .select(`${table}.${key} as owner_id`, "users.id", "users.first_name", "users.last_name", "users.username") as (Member & { owner_id: string })[];
  return { ...result, rows: result.rows.map((row) => ({ ...row, members: members.filter((member) => member.owner_id === row.id) })) };
}

export async function listAttributesPage(realmId: string, query: ListQuery) {
  await ready();
  const builder = getDb()("user_attributes").where({ realm_id: realmId });
  search(builder, ["name", "label"], query.q);
  if (query.filter === "required") builder.andWhere("required", 1);
  if (query.filter === "optional") builder.andWhere("required", 0);
  return paginate<UserAttributeRecord>(builder, query, ["id", "realm_id", "name", "label", "required", "created_at"], "label");
}

export async function listSessionsPage(realmId: string, query: ListQuery) {
  await ready();
  const builder = getDb()("sessions").join("users", "users.id", "sessions.user_id")
    .where("sessions.realm_id", realmId).whereNull("sessions.revoked_at")
    .andWhere("sessions.expires_at", ">", new Date().toISOString());
  search(builder, ["users.username", "users.first_name", "users.last_name", "sessions.ip"], query.q);
  return paginate<SessionRow>(builder, query,
    ["sessions.id", "sessions.created_at", "sessions.expires_at", "sessions.ip", "sessions.user_agent", "users.first_name", "users.last_name", "users.username"], "sessions.created_at", "desc");
}

export async function listEventsPage(realmId: string, query: ListQuery) {
  await ready();
  const builder = getDb()("events").leftJoin("users", "users.id", "events.user_id").where("events.realm_id", realmId);
  search(builder, ["events.type", "events.details", "events.ip", "users.username"], query.q);
  const types = ["LOGIN", "LOGIN_FAILED", "LOGOUT", "USER_CREATED", "USER_UPDATED", "USER_DELETED", "CLIENT_CREATED", "CLIENT_UPDATED", "ROLE_CREATED", "GROUP_CREATED", "REALM_CREATED", "LOGIN_SCREEN_UPDATED", "SESSION_REVOKED"];
  if (types.includes(query.filter)) builder.andWhere("events.type", query.filter);
  return paginate<EventRow>(builder, query,
    ["events.id", "events.type", "events.details", "events.ip", "events.created_at", "users.username", "users.first_name", "users.last_name"], "events.created_at", "desc");
}
