import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("user_attributes", (table) => {
    table.text("id").primary();
    table.text("realm_id").notNullable().references("id").inTable("realms").onDelete("CASCADE");
    table.text("name").notNullable();
    table.text("label").notNullable();
    table.integer("required").notNullable().defaultTo(0);
    table.text("created_at").notNullable();
    table.unique(["realm_id", "name"]);
  });

  await knex.schema.createTable("user_attribute_values", (table) => {
    table.text("user_id").notNullable().references("id").inTable("users").onDelete("CASCADE");
    table.text("attribute_id").notNullable().references("id").inTable("user_attributes").onDelete("CASCADE");
    table.text("value").notNullable().defaultTo("");
    table.primary(["user_id", "attribute_id"]);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("user_attribute_values");
  await knex.schema.dropTableIfExists("user_attributes");
}
