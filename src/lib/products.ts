export type CategorySlug = "streetwear" | "essentials" | "outerwear" | "accessories";

export interface ProductColor {
  name: string;
  hex: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  price: number;
  originalPrice?: number;
  category: string;
  collections: string[];
  description: string;
  details: string[];
  fabric: string;
  fit: string;
  sizes: string[];
  outOfStockSizes?: string[];
  colors: ProductColor[];
  images: string[];
  stockQuantity?: number;
  /** Whether the catalogue supplied usable size and colour choices. */
  catalogOptionsKnown?: boolean;
  isFeatured?: boolean;
  isNew?: boolean;
  isBestseller?: boolean;
  isSale?: boolean;
  popularity: number;
  releaseDate: string;
  seoTitle?: string;
  seoDescription?: string;
}

export interface CollectionInfo {
  slug: string;
  title: string;
  eyebrow: string;
  description: string;
  image: string;
  imageAlt?: string;
  accent?: string;
  displayOrder?: number;
  seoTitle?: string;
  seoDescription?: string;
}

export interface LookbookEntry {
  id: string;
  title: string;
  caption: string;
  lookNumber: string;
  image: string;
  imageAlt?: string;
  featuredSlugs: string[];
  aspect: "portrait" | "landscape" | "tall" | "square";
  collection: CategorySlug;
}

export const CATEGORIES: CollectionInfo[] = [
  {
    slug: "streetwear",
    title: "Streetwear",
    eyebrow: "01 / Silhouette",
    description:
      "Relaxed architectural volumes, heavyweight fleece, and urban layering engineered for movement and presence.",
    image: "/images/cat-essentials.jpg",
    accent: "#1F4BFF",
  },
  {
    slug: "essentials",
    title: "Essentials",
    eyebrow: "02 / Foundation",
    description:
      "Refined everyday uniforms cut from organic heavy cotton and brushed jersey. Quiet confidence, zero noise.",
    image: "/images/brand-story.jpg",
  },
  {
    slug: "outerwear",
    title: "Outerwear",
    eyebrow: "03 / Structure",
    description:
      "Sculptural wool overcoats, technical shells, and washed denim tailored to hold sharp lines through every season.",
    image: "/images/cat-outerwear.jpg",
  },
  {
    slug: "accessories",
    title: "Accessories",
    eyebrow: "04 / Objects",
    description:
      "Full-grain architectural leather bags and minimal optical frames designed to anchor any silhouette.",
    image: "/images/cat-accessories.jpg",
  },
];

export const SPECIAL_COLLECTIONS: Record<string, CollectionInfo> = {
  "new-arrivals": {
    slug: "new-arrivals",
    title: "New Arrivals",
    eyebrow: "Season Drop 04",
    description: "Fresh out of the ordinary. The latest NOREVA silhouettes, cut in limited demo quantities.",
    image: "/images/hero-campaign.jpg",
  },
  bestsellers: {
    slug: "bestsellers",
    title: "Bestsellers",
    eyebrow: "Signature Archive",
    description: "The defining pieces our community returns to season after season.",
    image: "/images/prod-wool-overcoat.jpg",
  },
};

export const PRODUCTS: Product[] = [
  {
    id: "nrv-001",
    slug: "obsidian-wool-overcoat",
    name: "Obsidian Double-Breasted Overcoat",
    subtitle: "Architectural wool blend coat",
    price: 380,
    category: "outerwear",
    collections: ["outerwear", "new-arrivals", "bestsellers"],
    description:
      "Cut to an elongated column silhouette with dropped shoulders and sharp peaked lapels. Crafted from a dense brushed wool blend that drapes cleanly over heavyweight knits or structured hoodies.",
    details: [
      "Double-breasted horn button closure",
      "Relaxed elongated architectural fit",
      "Fully lined in breathable matte viscose",
      "Deep welt pockets with interior chest pocket",
    ],
    fabric: "78% Recycled Wool, 22% Polyamide (540 GSM)",
    fit: "Oversized fit — take your true size for volume, or size down for a closer line.",
    sizes: ["XS", "S", "M", "L", "XL"],
    colors: [
      { name: "Obsidian Black", hex: "#141413" },
      { name: "Warm Charcoal", hex: "#3A3835" },
    ],
    images: ["/images/prod-wool-overcoat.jpg", "/images/cat-outerwear.jpg"],
    isNew: true,
    isBestseller: true,
    popularity: 98,
    releaseDate: "2026-11-18",
  },
  {
    id: "nrv-002",
    slug: "heavyweight-boxy-tee",
    name: "Heavyweight Boxy Mock Tee",
    subtitle: "320 GSM organic cotton jersey",
    price: 68,
    category: "essentials",
    collections: ["essentials", "new-arrivals", "bestsellers"],
    description:
      "Our foundational everyday tee. Built from crisp, dry-hand 320 GSM organic cotton with a slightly raised mock-rib neckline and wide cropped body that keeps its structure wash after wash.",
    details: [
      "High-density 1×1 ribbed mock collar",
      "Dropped shoulder boxy proportion",
      "Double-needle reinforced hem and sleeves",
      "Pre-shrunk garment-washed finish",
    ],
    fabric: "100% Organic Ring-Spun Cotton (320 GSM)",
    fit: "Relaxed boxy cut. Unisex sizing.",
    sizes: ["XS", "S", "M", "L", "XL"],
    colors: [
      { name: "Warm Ivory", hex: "#F2EDE4" },
      { name: "Deep Charcoal", hex: "#1E1E1C" },
      { name: "Stone Grey", hex: "#B9B2A7" },
    ],
    images: ["/images/prod-ivory-tee.jpg", "/images/brand-story.jpg"],
    isNew: true,
    isBestseller: true,
    popularity: 96,
    releaseDate: "2026-11-15",
  },
  {
    id: "nrv-003",
    slug: "atelier-fleece-crewneck",
    name: "Atelier Loopback Crewneck",
    subtitle: "Brushed heavyweight ivory fleece",
    price: 128,
    category: "essentials",
    collections: ["essentials", "bestsellers"],
    description:
      "Minimalist warmth rendered in sun-washed ivory. Cut with clean raglan-inspired drop shoulders and wide architectural cuffs for a calm, composed silhouette.",
    details: [
      "500 GSM unbrushed French terry interior",
      "Tone-on-tone flatlock seam construction",
      "Wide rib waistband sits cleanly at hip",
      "Garment dyed for subtle tonal depth",
    ],
    fabric: "100% Organic Cotton Fleece (500 GSM)",
    fit: "Relaxed editorial fit.",
    sizes: ["XS", "S", "M", "L", "XL"],
    outOfStockSizes: ["XS"],
    colors: [
      { name: "Unbleached Ivory", hex: "#EFEAE1" },
      { name: "Muted Sand", hex: "#CFC5B6" },
    ],
    images: ["/images/brand-story.jpg", "/images/prod-ivory-tee.jpg"],
    isBestseller: true,
    popularity: 91,
    releaseDate: "2026-10-28",
  },
  {
    id: "nrv-004",
    slug: "cobalt-architecture-hoodie",
    name: "Cobalt Block Studio Hoodie",
    subtitle: "Contrast panel heavyweight hoodie",
    price: 165,
    originalPrice: 195,
    category: "streetwear",
    collections: ["streetwear", "new-arrivals", "bestsellers"],
    description:
      "Where NOREVA's electric cobalt accent meets sculptural streetwear proportion. Features double-layer hood architecture, oversized kangaroo pocket, and contrast tonal sleeve paneling.",
    details: [
      "Double-lined sculptural hood without drawcord clutter",
      "Color-blocked sleeve paneling",
      "Heavy ribbed hem and elongated cuffs",
      "Brushed fleece interior for structure",
    ],
    fabric: "88% Cotton, 12% Recycled Polyester (520 GSM)",
    fit: "Generously oversized streetwear fit.",
    sizes: ["S", "M", "L", "XL"],
    colors: [
      { name: "Cobalt / Sky", hex: "#1F4BFF" },
      { name: "Washed Charcoal", hex: "#2A2A29" },
    ],
    images: ["/images/cat-essentials.jpg", "/images/editorial-campaign.jpg"],
    isNew: true,
    isBestseller: true,
    isSale: true,
    popularity: 95,
    releaseDate: "2026-11-20",
  },
  {
    id: "nrv-005",
    slug: "signal-ochre-hoodie",
    name: "Signal Ochre Pullover Hoodie",
    subtitle: "Sun-warmed heavyweight fleece",
    price: 148,
    category: "streetwear",
    collections: ["streetwear", "bestsellers"],
    description:
      "A deliberate burst of warm ochre against a neutral wardrobe. Constructed with raglan sleeves, brushed heavyweight fleece, and tonal matte hardware for effortless street styling.",
    details: [
      "Raglan sleeve construction for natural drape",
      "Matte metal-tipped tonal cotton cords",
      "Deep front kangaroo pocket",
      "Soft enzyme-washed exterior",
    ],
    fabric: "100% Combed Cotton (460 GSM)",
    fit: "Relaxed standard-oversized fit.",
    sizes: ["XS", "S", "M", "L", "XL"],
    colors: [
      { name: "Signal Ochre", hex: "#D69E2E" },
      { name: "Obsidian", hex: "#171716" },
    ],
    images: ["/images/prod-hoodie.jpg", "/images/cat-essentials.jpg"],
    isBestseller: true,
    popularity: 89,
    releaseDate: "2026-10-12",
  },
  {
    id: "nrv-006",
    slug: "monolith-leather-tote",
    name: "Monolith Structured Leather Tote",
    subtitle: "Full-grain matte black carryall",
    price: 290,
    category: "accessories",
    collections: ["accessories", "new-arrivals", "bestsellers"],
    description:
      "Sharp architectural geometry rendered in supple matte full-grain calfskin. Designed to stand upright on its own with minimal concealed magnetic fastening and an unbranded exterior.",
    details: [
      "Architectural rolled top handle",
      "Microsuede-lined interior with zip pocket",
      "Concealed magnetic bridge closure",
      "Protective metal base feet",
    ],
    fabric: "100% Vegetable-Tanned Full-Grain Leather",
    fit: "Dimensions: 34cm W × 28cm H × 14cm D",
    sizes: ["One Size"],
    colors: [
      { name: "Matte Black", hex: "#141413" },
      { name: "Espresso", hex: "#4A362C" },
    ],
    images: ["/images/cat-accessories.jpg", "/images/prod-tote.jpg"],
    isNew: true,
    isBestseller: true,
    popularity: 93,
    releaseDate: "2026-11-12",
  },
  {
    id: "nrv-007",
    slug: "high-collar-tech-shell",
    name: "High-Collar Technical Shell",
    subtitle: "Weather-resistant funnel-neck jacket",
    price: 245,
    originalPrice: 285,
    category: "outerwear",
    collections: ["outerwear", "new-arrivals"],
    description:
      "Stealth minimalism built for shifting city climates. A matte water-repellent technical weave cut with an exaggerated funnel collar that frames the jawline cleanly when zipped.",
    details: [
      "High stand funnel collar with concealed zip",
      "Matte water-repellent technical shell",
      "Articulated elbow darts for movement",
      "Two zippered concealed side pockets",
    ],
    fabric: "64% Recycled Nylon, 36% Organic Cotton",
    fit: "Boxy cropped layering fit.",
    sizes: ["S", "M", "L", "XL"],
    colors: [
      { name: "Pitch Charcoal", hex: "#1D1D1C" },
      { name: "Slate Ash", hex: "#595957" },
    ],
    images: ["/images/lookbook-8.jpg", "/images/prod-wool-overcoat.jpg"],
    isNew: true,
    isSale: true,
    popularity: 88,
    releaseDate: "2026-11-08",
  },
  {
    id: "nrv-008",
    slug: "draped-studio-overshirt",
    name: "Draped Poplin Studio Overshirt",
    subtitle: "Crisp ivory oversized shirting",
    price: 118,
    category: "essentials",
    collections: ["essentials", "new-arrivals"],
    description:
      "An effortless layering piece spun from crisp long-staple cotton poplin. Designed with generous volume through the sleeve and back pleat for relaxed editorial proportions.",
    details: [
      "Exaggerated dropped shoulder seam",
      "Mother-of-pearl tonal button placket",
      "Wide box pleat across back yoke",
      "Wear open, tucked, or knotted",
    ],
    fabric: "100% Organic Cotton Poplin",
    fit: "Intentionally oversized.",
    sizes: ["XS", "S", "M", "L"],
    colors: [
      { name: "Chalk White", hex: "#F7F5F0" },
      { name: "Warm Clay", hex: "#C8A086" },
    ],
    images: ["/images/prod-trench.jpg", "/images/prod-ivory-tee.jpg"],
    isNew: true,
    popularity: 86,
    releaseDate: "2026-11-02",
  },
  {
    id: "nrv-009",
    slug: "washed-selvedge-trucker",
    name: "Washed Selvedge Trucker Jacket",
    subtitle: "Sun-faded midweight indigo denim",
    price: 195,
    category: "outerwear",
    collections: ["outerwear", "bestsellers"],
    description:
      "A familiar utility icon re-proportioned with a wider chest and clean vintage wash. Built from 13.5 oz midweight denim that softens naturally with every wear.",
    details: [
      "13.5 oz rigid-to-soft washed denim",
      "Brushed pewter shank buttons",
      "Dual flap chest pockets and side welts",
      "Reinforced felled interior seams",
    ],
    fabric: "100% Cotton Denim (13.5 oz)",
    fit: "Relaxed cropped boxy fit.",
    sizes: ["S", "M", "L", "XL"],
    colors: [{ name: "Faded Indigo", hex: "#6B86A0" }],
    images: ["/images/prod-jacket.jpg", "/images/prod-trousers.jpg"],
    isBestseller: true,
    popularity: 85,
    releaseDate: "2026-09-25",
  },
  {
    id: "nrv-010",
    slug: "heavyweight-raw-denim",
    name: "Heavyweight Straight Denim",
    subtitle: "Three-wash capsule trouser",
    price: 155,
    category: "streetwear",
    collections: ["streetwear", "essentials"],
    description:
      "Straight-leg denim cut to stack lightly over boots or low-profile sneakers. Available in our three signature washes: washed sky, deep rinse indigo, and matte carbon black.",
    details: [
      "Mid-high rise with straight wide leg",
      "Custom matte hardware and tonal stitching",
      "Classic five-pocket architecture",
      "14 oz non-stretch woven denim",
    ],
    fabric: "100% Cotton Denim (14 oz)",
    fit: "True to size — straight relaxed leg.",
    sizes: ["28", "30", "32", "34", "36"],
    colors: [
      { name: "Carbon Black", hex: "#1B1B1B" },
      { name: "Rinse Indigo", hex: "#2A3646" },
      { name: "Washed Blue", hex: "#6985A2" },
    ],
    images: ["/images/prod-trousers.jpg", "/images/prod-jacket.jpg"],
    popularity: 84,
    releaseDate: "2026-09-18",
  },
  {
    id: "nrv-011",
    slug: "cognac-architect-messenger",
    name: "Cognac Bridle Messenger",
    subtitle: "Vegetable-tanned leather satchel",
    price: 260,
    originalPrice: 310,
    category: "accessories",
    collections: ["accessories"],
    description:
      "Rich cognac leather anchored by dark espresso bridle straps and brushed brass ring hardware. Built to hold a 15-inch laptop and daily studio essentials while developing a warm patina.",
    details: [
      "Dual belted front flap closure",
      "Adjustable wide leather crossbody strap",
      "Two gusseted exterior side pockets",
      "Unlined raw suede interior",
    ],
    fabric: "100% Saddle-Grade Bridle Leather",
    fit: "Dimensions: 38cm W × 29cm H × 11cm D",
    sizes: ["One Size"],
    colors: [
      { name: "Cognac / Espresso", hex: "#B96D43" },
      { name: "Black", hex: "#181817" },
    ],
    images: ["/images/prod-tote.jpg", "/images/cat-accessories.jpg"],
    isSale: true,
    popularity: 82,
    releaseDate: "2026-09-10",
  },
  {
    id: "nrv-012",
    slug: "wireframe-sun-optics",
    name: "Wireframe Round Sun Optics",
    subtitle: "Thin-rimmed metal UV400 eyewear",
    price: 112,
    category: "accessories",
    collections: ["accessories", "bestsellers"],
    description:
      "Lightweight circular frames forged in brushed gold-tone alloy with subtle black acetate rims and mirrored UV400 lenses. A crisp finishing accent for bright architectural afternoons.",
    details: [
      "100% UVA / UVB protective lenses",
      "Adjustable silicone nose pads",
      "Lightweight stainless steel temples",
      "Includes hard linen travel case (demo)",
    ],
    fabric: "Brushed Metal Alloy & Acetate Rim",
    fit: "Universal bridge fit (50-21-145mm)",
    sizes: ["One Size"],
    colors: [
      { name: "Emerald / Gold", hex: "#1F8A7B" },
      { name: "Smoke / Black", hex: "#2A2A29" },
    ],
    images: ["/images/prod-sunglasses.jpg", "/images/lookbook-8.jpg"],
    isBestseller: true,
    popularity: 87,
    releaseDate: "2026-10-04",
  },
];

export const LOOKBOOK_ENTRIES: LookbookEntry[] = [
  {
    id: "lb-01",
    title: "Concrete Silence",
    caption: "Brutalist proportion meets brushed monochrome wool. Autumn / Winter Campaign.",
    lookNumber: "LOOK 01",
    image: "/images/hero-campaign.jpg",
    featuredSlugs: ["obsidian-wool-overcoat", "heavyweight-boxy-tee"],
    aspect: "landscape",
    collection: "outerwear",
  },
  {
    id: "lb-02",
    title: "Nocturne Silhouette",
    caption: "High-collar technical shell layered over deep charcoal framing.",
    lookNumber: "LOOK 02",
    image: "/images/lookbook-8.jpg",
    featuredSlugs: ["high-collar-tech-shell", "wireframe-sun-optics"],
    aspect: "portrait",
    collection: "outerwear",
  },
  {
    id: "lb-03",
    title: "Chromatic Shift",
    caption: "Electric cobalt breaks the neutral discipline — studio hoodie capsule.",
    lookNumber: "LOOK 03",
    image: "/images/cat-essentials.jpg",
    featuredSlugs: ["cobalt-architecture-hoodie", "heavyweight-raw-denim"],
    aspect: "tall",
    collection: "streetwear",
  },
  {
    id: "lb-04",
    title: "Form & Stillness",
    caption: "Sculptural leather carryalls and tortoise acetate rested on raw travertine.",
    lookNumber: "LOOK 04",
    image: "/images/cat-accessories.jpg",
    featuredSlugs: ["monolith-leather-tote", "wireframe-sun-optics"],
    aspect: "portrait",
    collection: "accessories",
  },
  {
    id: "lb-05",
    title: "Morning Poplin",
    caption: "Sun-diffused studio layers in chalk ivory and warm amber tones.",
    lookNumber: "LOOK 05",
    image: "/images/prod-trench.jpg",
    featuredSlugs: ["draped-studio-overshirt"],
    aspect: "tall",
    collection: "essentials",
  },
  {
    id: "lb-06",
    title: "Atelier Study",
    caption: "Heavyweight organic cotton fleece captured in natural window light.",
    lookNumber: "LOOK 06",
    image: "/images/brand-story.jpg",
    featuredSlugs: ["atelier-fleece-crewneck", "heavyweight-boxy-tee"],
    aspect: "portrait",
    collection: "essentials",
  },
  {
    id: "lb-07",
    title: "Signal Urban",
    caption: "Ochre warmth framed against cold architectural glass.",
    lookNumber: "LOOK 07",
    image: "/images/prod-hoodie.jpg",
    featuredSlugs: ["signal-ochre-hoodie", "heavyweight-raw-denim"],
    aspect: "portrait",
    collection: "streetwear",
  },
  {
    id: "lb-08",
    title: "Raw Contrast",
    caption: "Textured monochrome leather and layered knitwear against unfinished concrete.",
    lookNumber: "LOOK 08",
    image: "/images/lookbook-7.jpg",
    featuredSlugs: ["obsidian-wool-overcoat", "monolith-leather-tote"],
    aspect: "landscape",
    collection: "outerwear",
  },
];

export function formatPrice(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function getProductBySlug(slug: string): Product | undefined {
  return PRODUCTS.find((p) => p.slug === slug);
}

export function getProductsByCollection(collection: string): Product[] {
  if (collection === "all") return PRODUCTS;
  return PRODUCTS.filter(
    (p) => p.category === collection || p.collections.includes(collection)
  );
}

export function getCollectionInfo(slug: string): CollectionInfo | undefined {
  const category = CATEGORIES.find((c) => c.slug === slug);
  if (category) return category;
  return SPECIAL_COLLECTIONS[slug];
}

export function getRelatedProducts(product: Product, count = 4, products: Product[] = PRODUCTS): Product[] {
  const sameCategory = products.filter(
    (p) => p.id !== product.id && p.category === product.category
  );
  const others = products.filter(
    (p) => p.id !== product.id && p.category !== product.category
  );
  return [...sameCategory, ...others].slice(0, count);
}

