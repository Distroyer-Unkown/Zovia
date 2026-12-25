-- Zovia Seed Data (idempotent)

insert into public.zovia_users (id, name, email, phone, password_hash, two_factor_enabled, two_factor_secret, recovery_codes)
values (
  'usr_aarav_01',
  'Aarav Mehta',
  'aarav.mehta@zovia-user.in',
  '+91 98450 11223',
  'seed:replace_via_api_register_or_reset',
  true,
  'ZOVIA-9K4M-2PL8-XQ71',
  '["ZOV-8841-KA","ZOV-1930-MP","ZOV-4429-TR","ZOV-7712-QX"]'::jsonb
) on conflict (id) do nothing;

insert into public.zovia_addresses (id, user_id, label, street, city, postal_code, country, phone, is_default)
values
  ('home', 'usr_aarav_01', 'Aarav Mehta (Home)', '402 Indiranagar 100ft Rd', 'Bengaluru', '560038', 'India', '+91 98450 11223', true),
  ('studio', 'usr_aarav_01', 'Aarav Mehta (London Studio)', '24 Clerkenwell Green', 'London', 'EC1R 0NA', 'UK', '+44 20 7946 0921', false)
on conflict (id) do nothing;

insert into public.zovia_products (id, title, maker, location, price_inr, original_price_inr, discount_label, description, rating, reviews, tag, image, image_alt, category, region)
values
  ('cat-1', 'SoundCraft ANC Studio Headphones', 'SoundCraft Global', 'Bengaluru', 12499, 15999, '22% OFF', '45-hour hybrid active noise cancellation, spatial audio drivers, and memory-foam ear cushions.', 4.9, 412, '{"kind":"free-ship"}'::jsonb, '/images/product-headphones.svg', 'SoundCraft ANC Studio Headphones', 'Audio & Electronics', 'India'),
  ('cat-2', 'Auralis Smart Desk Speaker', 'Auralis Audio', 'London', 7899, null, null, null, 4.7, 165, '{"kind":"code","code":"SAVE20"}'::jsonb, '/images/spotlight-watch.svg', 'Auralis Smart Desk Speaker', 'Audio & Electronics', 'UK & US'),
  ('cat-3', 'Kora Stoneware Vase & Bowl Set', 'Jaipur Kiln', 'Jaipur', 3450, null, null, null, 4.9, 98, '{"kind":"delivery","days":2}'::jsonb, '/images/spotlight-vessel.svg', 'Kora Stoneware Vase & Bowl Set', 'Home & Kitchen', 'India'),
  ('cat-4', 'Nomad Weatherproof Laptop Pack', 'Nomad Carry Co.', 'Austin', 5999, null, null, null, 4.8, 310, '{"kind":"coupon","code":"FREESHIP"}'::jsonb, '/images/spotlight-duffel.svg', 'Nomad Weatherproof Laptop Pack', 'Travel & Footwear', 'UK & US'),
  ('cat-5', 'Stride Minimalist Suede Sneakers', 'Stride Footwear', 'London', 9200, null, null, null, 4.6, 142, '{"kind":"free-ship"}'::jsonb, '/images/product-watch.svg', 'Stride Minimalist Suede Sneakers', 'Travel & Footwear', 'UK & US'),
  ('cat-6', 'Keyflow 75% Wireless Mechanical', 'Keyflow Studio', 'Mumbai', 8299, null, null, null, 4.7, 194, '{"kind":"coupon","code":"FREESHIP"}'::jsonb, '/images/product-bag.svg', 'Keyflow 75% Wireless Mechanical Keyboard', 'Audio & Electronics', 'India'),
  ('cat-7', 'Chrono Steel Hybrid Watch', 'Thames Horology', 'London', 18900, null, null, null, 4.8, 289, '{"kind":"code","code":"SAVE20"}'::jsonb, '/images/product-watch.svg', 'Chrono Steel hybrid smartwatch with leather strap', 'Travel & Footwear', 'UK & US'),
  ('cat-8', 'BrewCraft Gooseneck Kettle', 'BrewCraft Co.', 'Austin', 6499, null, null, null, 4.9, 630, '{"kind":"delivery","days":2}'::jsonb, '/images/product-coffee.svg', 'BrewCraft matte gooseneck pour-over kettle', 'Home & Kitchen', 'UK & US'),
  ('cat-9', 'Pulse Mini Speaker', 'Pulse Audio', 'Bengaluru', 5499, null, null, null, 4.4, 118, '{"kind":"free-ship"}'::jsonb, '/images/spotlight-watch.svg', 'Pulse compact bluetooth speaker', 'Audio & Electronics', 'India'),
  ('p1', 'SoundCraft ANC Studio Headphones', 'SoundCraft Global', 'Bengaluru', 12499, null, null, null, 4.9, 412, '{"kind":"free-ship"}'::jsonb, '/images/product-headphones.svg', 'SoundCraft ANC studio over-ear headphones', 'Audio & Electronics', 'India'),
  ('p2', 'Chrono Steel Hybrid Watch', 'Thames Horology', 'London', 18900, null, null, null, 4.8, 289, '{"kind":"code","code":"SAVE20"}'::jsonb, '/images/product-watch.svg', 'Chrono Steel hybrid smartwatch with leather strap', 'Travel & Footwear', 'UK & US'),
  ('p3', 'BrewCraft Gooseneck Kettle', 'BrewCraft Co.', 'Austin', 6499, null, null, null, 4.9, 630, '{"kind":"delivery","days":2}'::jsonb, '/images/product-coffee.svg', 'BrewCraft matte gooseneck pour-over kettle', 'Home & Kitchen', 'UK & US'),
  ('p4', 'Keyflow 75% Mechanical', 'Keyflow Studio', 'Mumbai', 8299, null, null, null, 4.7, 194, '{"kind":"coupon","code":"FREESHIP"}'::jsonb, '/images/product-bag.svg', 'Keyflow 75% compact mechanical keyboard', 'Audio & Electronics', 'India')
on conflict (id) do nothing;

insert into public.zovia_carts (user_id, coupon_code)
values ('usr_aarav_01', 'SAVE20')
on conflict (user_id) do nothing;

insert into public.zovia_cart_items (id, user_id, product_id, variant, qty)
values
  ('ci-1', 'usr_aarav_01', 'cat-1', 'Color: Deep Navy · Standard Wireless', 1),
  ('ci-2', 'usr_aarav_01', 'cat-3', 'Finish: Speckled Sand · Set of 3', 2)
on conflict (id) do nothing;

insert into public.zovia_wishlists (user_id, product_id)
values
  ('usr_aarav_01', 'cat-7'),
  ('usr_aarav_01', 'cat-2')
on conflict do nothing;

insert into public.zovia_orders (id, user_id, address, shipping_method, currency, coupon_code, subtotal_inr, discount_inr, gst_inr, shipping_inr, total_inr, status, payment_method, razorpay_order_id, razorpay_payment_id, awb)
values (
  'ZOV-2026-84912',
  'usr_aarav_01',
  '{"id":"home","label":"Aarav Mehta (Home)","street":"402 Indiranagar 100ft Rd","city":"Bengaluru","postalCode":"560038","country":"India","phone":"+91 98450 11223","isDefault":true}'::jsonb,
  'express',
  'INR',
  'SAVE20',
  19399,
  3880,
  2793,
  0,
  18312,
  'in_transit',
  'upi',
  'order_RzP84912',
  'pay_RzP84912',
  'BLR-99201482'
) on conflict (id) do nothing;

insert into public.zovia_sellers (id, name, hub, plan_id, commission_rate, monthly_fee_inr, next_billing_date, revenue_30d_inr, orders_fulfilled, repeat_customers, rating)
values (
  'sel_soundcraft',
  'SoundCraft Global',
  'Bengaluru Fulfillment Hub',
  'pro',
  0.035,
  1499,
  'Jan 24, 2027',
  1482400,
  1284,
  642,
  4.9
) on conflict (id) do nothing;
