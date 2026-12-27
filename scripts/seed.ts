// Creates the tables and loads the dataset. Safe to run again.
import { config } from "dotenv";
import { neon } from "@neondatabase/serverless";
import restaurants from "../data/restaurants.json";
import dishes from "../data/dishes.json";

config({ path: ".env.local" });

const tables = [
  `create table if not exists users (
    id serial primary key,
    email text unique not null,
    password_hash text,
    diet text not null check (diet in ('veg','jain','eggetarian','nonveg')),
    allergens text[] not null default '{}',
    city text not null,
    address text,
    lat float, lng float,
    budget int not null default 500
  )`,
  `create table if not exists tokens (
    token_hash text primary key,
    user_id int not null references users(id)
  )`,
  `create table if not exists restaurants (
    id text primary key, name text, city text, cuisine text, description text,
    lat float, lng float, rating float, open_hours text, is_open boolean, price_band int
  )`,
  `create table if not exists dishes (
    id text primary key, restaurant_id text references restaurants(id), name text,
    veg_type text, jain_friendly boolean, spice_level int, allergens text[],
    price int, prep_minutes int, rating float
  )`,
  `create table if not exists cart_items (
    user_id int references users(id),
    dish_id text references dishes(id),
    qty int not null check (qty > 0),
    primary key (user_id, dish_id)
  )`,
  `create table if not exists confirmations (
    id text primary key,
    user_id int not null references users(id),
    cart jsonb not null,
    total int not null,
    expires_at timestamptz not null,
    used boolean not null default false
  )`,
  `create table if not exists orders (
    id serial primary key,
    user_id int not null references users(id),
    items jsonb not null,
    total int not null,
    eta_minutes int not null,
    cancelled boolean not null default false,
    placed_at timestamptz not null default now()
  )`,
];

async function main() {
  const sql = neon(process.env.DATABASE_URL!);
  for (const t of tables) await sql.query(t);

  await sql.query(
    `insert into restaurants select * from json_populate_recordset(null::restaurants, $1::json)
     on conflict (id) do nothing`,
    [JSON.stringify(restaurants)]
  );
  await sql.query(
    `insert into dishes select * from json_populate_recordset(null::dishes, $1::json)
     on conflict (id) do nothing`,
    [JSON.stringify(dishes)]
  );

  const [count] = await sql.query(
    `select (select count(*) from restaurants) as restaurants,
            (select count(*) from dishes) as dishes`
  );
  console.log("Loaded:", count);
}

main();