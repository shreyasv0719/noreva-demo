-- =====================================================================
-- NOREVA Full-Stack E-Commerce — Seed Data (Categories & Products)
-- Run AFTER 0001_initial_schema.sql. Safe to re-run (uses ON CONFLICT).
-- =====================================================================

-- 1. Categories
insert into public.categories (name, slug, description, image_url)
values
  ('Streetwear', 'streetwear', 'Relaxed architectural volumes, heavyweight fleece, and urban layering engineered for movement and presence.', '/images/cat-essentials.jpg'),
  ('Essentials', 'essentials', 'Refined everyday uniforms cut from organic heavy cotton and brushed jersey. Quiet confidence, zero noise.', '/images/brand-story.jpg'),
  ('Outerwear', 'outerwear', 'Sculptural wool overcoats, technical shells, and washed denim tailored to hold sharp lines through every season.', '/images/cat-outerwear.jpg'),
  ('Accessories', 'accessories', 'Full-grain architectural leather bags and minimal optical frames designed to anchor any silhouette.', '/images/cat-accessories.jpg')
on conflict (slug) do update set
  name = excluded.name,
  description = excluded.description,
  image_url = excluded.image_url;

-- 2. Products (mapped to category slugs)
insert into public.products (
  name, slug, subtitle, description, price, original_price, category_id,
  images, available_sizes, available_colours, fabric, fit, details,
  stock_quantity, is_featured, is_active, popularity
)
values
  (
    'Obsidian Double-Breasted Overcoat',
    'obsidian-wool-overcoat',
    'Architectural wool blend coat',
    'Cut to an elongated column silhouette with dropped shoulders and sharp peaked lapels. Crafted from a dense brushed wool blend that drapes cleanly over heavyweight knits or structured hoodies.',
    380, null,
    (select id from public.categories where slug = 'outerwear'),
    '["/images/prod-wool-overcoat.jpg","/images/cat-outerwear.jpg"]'::jsonb,
    '["XS","S","M","L","XL"]'::jsonb,
    '[{"name":"Obsidian Black","hex":"#141413"},{"name":"Warm Charcoal","hex":"#3A3835"}]'::jsonb,
    '78% Recycled Wool, 22% Polyamide (540 GSM)',
    'Oversized fit — take your true size for volume, or size down for a closer line.',
    '["Double-breasted horn button closure","Relaxed elongated architectural fit","Fully lined in breathable matte viscose","Deep welt pockets with interior chest pocket"]'::jsonb,
    24, true, true, 98
  ),
  (
    'Heavyweight Boxy Mock Tee',
    'heavyweight-boxy-tee',
    '320 GSM organic cotton jersey',
    'Our foundational everyday tee. Built from crisp, dry-hand 320 GSM organic cotton with a slightly raised mock-rib neckline and wide cropped body that keeps its structure wash after wash.',
    68, null,
    (select id from public.categories where slug = 'essentials'),
    '["/images/prod-ivory-tee.jpg","/images/brand-story.jpg"]'::jsonb,
    '["XS","S","M","L","XL"]'::jsonb,
    '[{"name":"Warm Ivory","hex":"#F2EDE4"},{"name":"Deep Charcoal","hex":"#1E1E1C"},{"name":"Stone Grey","hex":"#B9B2A7"}]'::jsonb,
    '100% Organic Ring-Spun Cotton (320 GSM)',
    'Relaxed boxy cut. Unisex sizing.',
    '["High-density 1×1 ribbed mock collar","Dropped shoulder boxy proportion","Double-needle reinforced hem and sleeves","Pre-shrunk garment-washed finish"]'::jsonb,
    60, true, true, 96
  ),
  (
    'Atelier Loopback Crewneck',
    'atelier-fleece-crewneck',
    'Brushed heavyweight ivory fleece',
    'Minimalist warmth rendered in sun-washed ivory. Cut with clean raglan-inspired drop shoulders and wide architectural cuffs for a calm, composed silhouette.',
    128, null,
    (select id from public.categories where slug = 'essentials'),
    '["/images/brand-story.jpg","/images/prod-ivory-tee.jpg"]'::jsonb,
    '["S","M","L","XL"]'::jsonb,
    '[{"name":"Unbleached Ivory","hex":"#EFEAE1"},{"name":"Muted Sand","hex":"#CFC5B6"}]'::jsonb,
    '100% Organic Cotton Fleece (500 GSM)',
    'Relaxed editorial fit.',
    '["500 GSM unbrushed French terry interior","Tone-on-tone flatlock seam construction","Wide rib waistband sits cleanly at hip","Garment dyed for subtle tonal depth"]'::jsonb,
    35, true, true, 91
  ),
  (
    'Cobalt Block Studio Hoodie',
    'cobalt-architecture-hoodie',
    'Contrast panel heavyweight hoodie',
    'Where NOREVA''s electric cobalt accent meets sculptural streetwear proportion. Features double-layer hood architecture, oversized kangaroo pocket, and contrast tonal sleeve paneling.',
    165, 195,
    (select id from public.categories where slug = 'streetwear'),
    '["/images/cat-essentials.jpg","/images/editorial-campaign.jpg"]'::jsonb,
    '["S","M","L","XL"]'::jsonb,
    '[{"name":"Cobalt / Sky","hex":"#1F4BFF"},{"name":"Washed Charcoal","hex":"#2A2A29"}]'::jsonb,
    '88% Cotton, 12% Recycled Polyester (520 GSM)',
    'Generously oversized streetwear fit.',
    '["Double-lined sculptural hood without drawcord clutter","Color-blocked sleeve paneling","Heavy ribbed hem and elongated cuffs","Brushed fleece interior for structure"]'::jsonb,
    28, true, true, 95
  ),
  (
    'Signal Ochre Pullover Hoodie',
    'signal-ochre-hoodie',
    'Sun-warmed heavyweight fleece',
    'A deliberate burst of warm ochre against a neutral wardrobe. Constructed with raglan sleeves, brushed heavyweight fleece, and tonal matte hardware for effortless street styling.',
    148, null,
    (select id from public.categories where slug = 'streetwear'),
    '["/images/prod-hoodie.jpg","/images/cat-essentials.jpg"]'::jsonb,
    '["XS","S","M","L","XL"]'::jsonb,
    '[{"name":"Signal Ochre","hex":"#D69E2E"},{"name":"Obsidian","hex":"#171716"}]'::jsonb,
    '100% Combed Cotton (460 GSM)',
    'Relaxed standard-oversized fit.',
    '["Raglan sleeve construction for natural drape","Matte metal-tipped tonal cotton cords","Deep front kangaroo pocket","Soft enzyme-washed exterior"]'::jsonb,
    40, false, true, 89
  ),
  (
    'Monolith Structured Leather Tote',
    'monolith-leather-tote',
    'Full-grain matte black carryall',
    'Sharp architectural geometry rendered in supple matte full-grain calfskin. Designed to stand upright on its own with minimal concealed magnetic fastening and an unbranded exterior.',
    290, null,
    (select id from public.categories where slug = 'accessories'),
    '["/images/cat-accessories.jpg","/images/prod-tote.jpg"]'::jsonb,
    '["One Size"]'::jsonb,
    '[{"name":"Matte Black","hex":"#141413"},{"name":"Espresso","hex":"#4A362C"}]'::jsonb,
    '100% Vegetable-Tanned Full-Grain Leather',
    'Dimensions: 34cm W × 28cm H × 14cm D',
    '["Architectural rolled top handle","Microsuede-lined interior with zip pocket","Concealed magnetic bridge closure","Protective metal base feet"]'::jsonb,
    18, true, true, 93
  ),
  (
    'High-Collar Technical Shell',
    'high-collar-tech-shell',
    'Weather-resistant funnel-neck jacket',
    'Stealth minimalism built for shifting city climates. A matte water-repellent technical weave cut with an exaggerated funnel collar that frames the jawline cleanly when zipped.',
    245, 285,
    (select id from public.categories where slug = 'outerwear'),
    '["/images/lookbook-8.jpg","/images/prod-wool-overcoat.jpg"]'::jsonb,
    '["S","M","L","XL"]'::jsonb,
    '[{"name":"Pitch Charcoal","hex":"#1D1D1C"},{"name":"Slate Ash","hex":"#595957"}]'::jsonb,
    '64% Recycled Nylon, 36% Organic Cotton',
    'Boxy cropped layering fit.',
    '["High stand funnel collar with concealed zip","Matte water-repellent technical shell","Articulated elbow darts for movement","Two zippered concealed side pockets"]'::jsonb,
    22, true, true, 88
  ),
  (
    'Draped Poplin Studio Overshirt',
    'draped-studio-overshirt',
    'Crisp ivory oversized shirting',
    'An effortless layering piece spun from crisp long-staple cotton poplin. Designed with generous volume through the sleeve and back pleat for relaxed editorial proportions.',
    118, null,
    (select id from public.categories where slug = 'essentials'),
    '["/images/prod-trench.jpg","/images/prod-ivory-tee.jpg"]'::jsonb,
    '["XS","S","M","L"]'::jsonb,
    '[{"name":"Chalk White","hex":"#F7F5F0"},{"name":"Warm Clay","hex":"#C8A086"}]'::jsonb,
    '100% Organic Cotton Poplin',
    'Intentionally oversized.',
    '["Exaggerated dropped shoulder seam","Mother-of-pearl tonal button placket","Wide box pleat across back yoke","Wear open, tucked, or knotted"]'::jsonb,
    30, false, true, 86
  ),
  (
    'Washed Selvedge Trucker Jacket',
    'washed-selvedge-trucker',
    'Sun-faded midweight indigo denim',
    'A familiar utility icon re-proportioned with a wider chest and clean vintage wash. Built from 13.5 oz midweight denim that softens naturally with every wear.',
    195, null,
    (select id from public.categories where slug = 'outerwear'),
    '["/images/prod-jacket.jpg","/images/prod-trousers.jpg"]'::jsonb,
    '["S","M","L","XL"]'::jsonb,
    '[{"name":"Faded Indigo","hex":"#6B86A0"}]'::jsonb,
    '100% Cotton Denim (13.5 oz)',
    'Relaxed cropped boxy fit.',
    '["13.5 oz rigid-to-soft washed denim","Brushed pewter shank buttons","Dual flap chest pockets and side welts","Reinforced felled interior seams"]'::jsonb,
    25, false, true, 85
  ),
  (
    'Heavyweight Straight Denim',
    'heavyweight-raw-denim',
    'Three-wash capsule trouser',
    'Straight-leg denim cut to stack lightly over boots or low-profile sneakers. Available in our three signature washes: washed sky, deep rinse indigo, and matte carbon black.',
    155, null,
    (select id from public.categories where slug = 'streetwear'),
    '["/images/prod-trousers.jpg","/images/prod-jacket.jpg"]'::jsonb,
    '["28","30","32","34","36"]'::jsonb,
    '[{"name":"Carbon Black","hex":"#1B1B1B"},{"name":"Rinse Indigo","hex":"#2A3646"},{"name":"Washed Blue","hex":"#6985A2"}]'::jsonb,
    '100% Cotton Denim (14 oz)',
    'True to size — straight relaxed leg.',
    '["Mid-high rise with straight wide leg","Custom matte hardware and tonal stitching","Classic five-pocket architecture","14 oz non-stretch woven denim"]'::jsonb,
    45, false, true, 84
  ),
  (
    'Cognac Bridle Messenger',
    'cognac-architect-messenger',
    'Vegetable-tanned leather satchel',
    'Rich cognac leather anchored by dark espresso bridle straps and brushed brass ring hardware. Built to hold a 15-inch laptop and daily studio essentials while developing a warm patina.',
    260, 310,
    (select id from public.categories where slug = 'accessories'),
    '["/images/prod-tote.jpg","/images/cat-accessories.jpg"]'::jsonb,
    '["One Size"]'::jsonb,
    '[{"name":"Cognac / Espresso","hex":"#B96D43"},{"name":"Black","hex":"#181817"}]'::jsonb,
    '100% Saddle-Grade Bridle Leather',
    'Dimensions: 38cm W × 29cm H × 11cm D',
    '["Dual belted front flap closure","Adjustable wide leather crossbody strap","Two gusseted exterior side pockets","Unlined raw suede interior"]'::jsonb,
    14, false, true, 82
  ),
  (
    'Wireframe Round Sun Optics',
    'wireframe-sun-optics',
    'Thin-rimmed metal UV400 eyewear',
    'Lightweight circular frames forged in brushed gold-tone alloy with subtle black acetate rims and mirrored UV400 lenses. A crisp finishing accent for bright architectural afternoons.',
    112, null,
    (select id from public.categories where slug = 'accessories'),
    '["/images/prod-sunglasses.jpg","/images/lookbook-8.jpg"]'::jsonb,
    '["One Size"]'::jsonb,
    '[{"name":"Emerald / Gold","hex":"#1F8A7B"},{"name":"Smoke / Black","hex":"#2A2A29"}]'::jsonb,
    'Brushed Metal Alloy & Acetate Rim',
    'Universal bridge fit (50-21-145mm)',
    '["100% UVA / UVB protective lenses","Adjustable silicone nose pads","Lightweight stainless steel temples","Includes hard linen travel case"]'::jsonb,
    50, false, true, 87
  )
on conflict (slug) do nothing;

