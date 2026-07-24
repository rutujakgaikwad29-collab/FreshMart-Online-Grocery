
-- Safe Setup Script for FreshMart Grocery
-- This script is idempotent: it can be run multiple times safely.

-- 1. Create Products Table
create table if not exists public.products (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  description text,
  price numeric not null,
  category text not null,
  unit text not null,
  image text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS on Products
alter table public.products enable row level security;

-- Policies for Products
drop policy if exists "Allow public read access" on public.products;
create policy "Allow public read access"
on public.products
for select
to public
using (true);

-- 2. Insert Initial Data (Only if empty to avoid duplicates)
do $$
begin
  if not exists (select 1 from public.products) then
    insert into public.products (name, description, price, category, unit, image) values
      ('Organic Bananas', 'Fresh, sweet organic bananas.', 60, 'Fruits', 'kg', 'https://images.unsplash.com/photo-1603833665858-e61d17a86224?auto=format&fit=crop&q=80&w=400'),
      ('Gala Apples', 'Crisp and juicy apples, perfect for snacking.', 180, 'Fruits', 'kg', 'https://images.unsplash.com/photo-1560806887-1e4cd0b6bccb?auto=format&fit=crop&q=80&w=400'),
      ('Baby Spinach', 'Pre-washed tender baby spinach leaves.', 45, 'Vegetables', 'bunch', 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?auto=format&fit=crop&q=80&w=400'),
      ('Whole Milk', 'Creamy, farm-fresh organic whole milk.', 65, 'Dairy', 'L', 'https://images.unsplash.com/photo-1563636619-e9107daaf421?auto=format&fit=crop&q=80&w=400'),
      ('Sourdough Loaf', 'Artisan bakery sourdough with a crunchy crust.', 120, 'Bakery', 'loaf', 'https://images.unsplash.com/photo-1585478259715-876a6a81b244?auto=format&fit=crop&q=80&w=400'),
      ('Chicken Breast', 'Boneless, skinless organic chicken breast.', 450, 'Meat', 'kg', 'https://images.unsplash.com/photo-1604503468506-a8da13d82791?auto=format&fit=crop&q=80&w=400'),
      ('Avocados', 'Perfectly ripe Haas avocados.', 250, 'Vegetables', 'kg', 'https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?auto=format&fit=crop&q=80&w=400'),
      ('Red Bell Pepper', 'Sweet and crunchy red bell peppers.', 140, 'Vegetables', 'kg', 'https://images.unsplash.com/photo-1589412225841-f2f63f319223?auto=format&fit=crop&q=80&w=400'),
      ('Greek Yogurt', 'Protein-packed plain Greek yogurt.', 85, 'Dairy', 'cup', 'https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&q=80&w=400'),
      ('Almond Butter', 'Smooth, roasted almond butter with no added salt.', 850, 'Pantry', 'jar', 'https://images.unsplash.com/photo-1590080875515-8a3a8dc5735e?auto=format&fit=crop&q=80&w=400'),
      ('Brown Eggs', 'A dozen large, free-range brown eggs.', 110, 'Dairy', 'dozen', 'https://images.unsplash.com/photo-1582722872445-44c5f1f2c8e5?auto=format&fit=crop&q=80&w=400'),
      ('Cheddar Cheese', 'Aged sharp white cheddar cheese block.', 420, 'Dairy', '200g', 'https://images.unsplash.com/photo-1618067424219-55695c22237d?auto=format&fit=crop&q=80&w=400'),
      ('Strawberries', 'Fresh, sweet red strawberries.', 150, 'Fruits', 'box', 'https://images.unsplash.com/photo-1464965911861-746a04b4b0ae?auto=format&fit=crop&q=80&w=400'),
      ('Carrots', 'Crunchy orange carrots, great for snacks.', 40, 'Vegetables', 'kg', 'https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?auto=format&fit=crop&q=80&w=400'),
      ('Olive Oil', 'Extra virgin olive oil, cold pressed.', 850, 'Pantry', 'bottle', 'https://images.unsplash.com/photo-1474979266404-7cbf9f732a37?auto=format&fit=crop&q=80&w=400'),
      ('Croissants', 'Buttery, flaky french croissants.', 180, 'Bakery', 'pack', 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&q=80&w=400'),
      ('Salmon Fillet', 'Fresh Atlantic salmon fillet.', 1200, 'Meat', 'kg', 'https://images.unsplash.com/photo-1599084993091-1cb5c0721cc6?auto=format&fit=crop&q=80&w=400'),
      ('Everything Bagels', 'Freshly baked bagels with sesame and poppy seeds.', 200, 'Bakery', 'pack', 'https://images.unsplash.com/photo-1585478259715-876a6a81b244?auto=format&fit=crop&q=80&w=400'),
      ('Ground Beef', 'Lean organic ground beef, perfect for burgers.', 550, 'Meat', 'kg', 'https://images.unsplash.com/photo-1588166524941-3bf61a9c41db?auto=format&fit=crop&q=80&w=400'),
      ('Spaghetti Pasta', 'Authentic Italian spaghetti pasta.', 120, 'Pantry', 'pack', 'https://images.unsplash.com/photo-1598965402089-897ce52e8355?auto=format&fit=crop&q=80&w=400'),
      ('Basmati Rice', 'Premium long-grain aged basmati rice.', 350, 'Pantry', 'kg', 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&q=80&w=400'),
      ('Chocolate Cookies', 'Soft and chewy chocolate chip cookies.', 150, 'Bakery', 'box', 'https://images.unsplash.com/photo-1499636136210-6f4ee915583e?auto=format&fit=crop&q=80&w=400'),
      ('Organic Honey', 'Pure raw organic honey.', 400, 'Pantry', 'jar', 'https://images.unsplash.com/photo-1587049352851-8d4e8918dcf1?auto=format&fit=crop&q=80&w=400'),
      ('Cherry Tomatoes', 'Sweet and juicy red cherry tomatoes.', 80, 'Vegetables', 'box', 'https://images.unsplash.com/photo-1546470427-f5b9cdd4bf9e?auto=format&fit=crop&q=80&w=400'),
      ('Blueberries', 'Antioxidant-rich fresh blueberries.', 300, 'Fruits', 'box', 'https://images.unsplash.com/photo-1498557850523-fd3d118b962e?auto=format&fit=crop&q=80&w=400');
  end if;
end $$;

-- 3. Create Orders Table
create table if not exists public.orders (
  id uuid default gen_random_uuid() primary key,
  user_id text not null,
  items jsonb not null,
  total numeric not null,
  status text not null,
  date timestamp with time zone default timezone('utc'::text, now()) not null,
  shipping_address jsonb
);

-- Enable RLS on Orders
alter table public.orders enable row level security;

-- Policies for Orders
drop policy if exists "Allow public read/write access to orders" on public.orders;
create policy "Allow public read/write access to orders"
on public.orders
for all
to public
using (true)
with check (true);


-- 4. Create Storage Bucket for Product Images
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

-- Storage Policies
drop policy if exists "Public Access" on storage.objects;
create policy "Public Access"
on storage.objects for select
to public
using ( bucket_id = 'product-images' );

drop policy if exists "Allow Uploads" on storage.objects;
create policy "Allow Uploads"
on storage.objects for insert
to public
with check ( bucket_id = 'product-images' );
