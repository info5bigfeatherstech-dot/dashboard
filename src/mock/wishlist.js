export const WISHLIST_STATS = {
  productsWishlisted: 778,
  totalWishlistUsers: 1512,
  conversionRate: 14.55,
  revenueGenerated: 104815,
};

const BASE_WISHLIST_ITEMS = [
  {
    id: "wl-1",
    name: "Classic Cotton Kurta Set",
    subtitle: "Men's Ethnic Wear • SKU-KRT-101",
    image: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=120&h=120&fit=crop",
    wishlistedBy: 214,
    addToCartCount: 68,
    addToCartPercent: 31.8,
    convertedRate: 18.4,
    avgTimeDays: 3.2,
    status: "IN-STOCK",
    revenue: 34200,
  },
  {
    id: "wl-2",
    name: "Handcrafted Leather Tote Bag",
    subtitle: "Accessories • SKU-BAG-204",
    image: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=120&h=120&fit=crop",
    wishlistedBy: 176,
    addToCartCount: 52,
    addToCartPercent: 29.5,
    convertedRate: 15.9,
    avgTimeDays: 4.5,
    status: "IN-STOCK",
    revenue: 28900,
  },
  {
    id: "wl-3",
    name: "Minimalist Ceramic Dinner Set",
    subtitle: "Home & Living • SKU-CRM-309",
    image: "https://images.unsplash.com/photo-1610701596007-11502861dcfa?w=120&h=120&fit=crop",
    wishlistedBy: 142,
    addToCartCount: 39,
    addToCartPercent: 27.5,
    convertedRate: 12.1,
    avgTimeDays: 6.1,
    status: "IN-STOCK",
    revenue: 22450,
  },
  {
    id: "wl-4",
    name: "Wireless Noise-Cancelling Headphones",
    subtitle: "Electronics • SKU-AUD-412",
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=120&h=120&fit=crop",
    wishlistedBy: 129,
    addToCartCount: 41,
    addToCartPercent: 31.8,
    convertedRate: 14.2,
    avgTimeDays: 2.8,
    status: "IN-STOCK",
    revenue: 19265,
  },
];

const EXTRA_PRODUCT_NAMES = [
  ["Linen Mandarin Collar Shirt", "Apparel • SKU-LIN-501"],
  ["Artisanal Brass Table Lamp", "Home Decor • SKU-LMP-502"],
  ["Organic Green Tea Gift Box", "Gourmet • SKU-TEA-503"],
  ["Running Shoes AirStride Pro", "Footwear • SKU-SHU-504"],
  ["Silk Embroidered Dupatta", "Women's Ethnic • SKU-DUP-505"],
  ["Stainless Steel Insulated Flask", "Kitchen • SKU-FLK-506"],
  ["Matte Black Smartwatch Series 4", "Wearables • SKU-WTC-507"],
  ["Sandalwood Soy Scented Candle", "Home Fragrance • SKU-CND-508"],
  ["Denim Relaxed Fit Jacket", "Outerwear • SKU-JKT-509"],
  ["Bamboo Serving Platter Set", "Dining • SKU-BMB-510"],
  ["Polarized Aviator Sunglasses", "Eyewear • SKU-SUN-511"],
  ["Mechanical Wireless Keyboard", "Tech Accessories • SKU-KBD-512"],
  ["Handloom Cotton Bedsheet", "Bedding • SKU-BED-513"],
  ["Canvas Weekend Duffel Bag", "Travel • SKU-TRV-514"],
  ["Cold-Pressed Almond Body Oil", "Personal Care • SKU-OIL-515"],
  ["Terracotta Planter Trio", "Garden • SKU-PLT-516"],
  ["Merino Wool Crewneck Sweater", "Winter Wear • SKU-SWT-517"],
  ["Compact Espresso Maker", "Appliances • SKU-ESP-518"],
  ["Minimalist Wall Clock", "Home Decor • SKU-CLK-519"],
  ["Ergonomic Laptop Stand", "Workspace • SKU-LPT-520"],
];

const GENERATED_ITEMS = EXTRA_PRODUCT_NAMES.map(([name, subtitle], idx) => {
  const wishlistedBy = 98 - idx * 3;
  const addToCartCount = Math.max(8, Math.round(wishlistedBy * (0.22 + (idx % 4) * 0.03)));
  const addToCartPercent = Number(((addToCartCount / wishlistedBy) * 100).toFixed(1));
  const convertedRate = Number((9.5 + (idx % 7) * 1.4).toFixed(1));
  const avgTimeDays = Number((2.4 + (idx % 6) * 0.9).toFixed(1));
  const statuses = ["IN-STOCK", "IN-STOCK", "IN-STOCK", "LOW-STOCK", "OUT-OF-STOCK"];
  return {
    id: `wl-${idx + 5}`,
    name,
    subtitle,
    image: "",
    wishlistedBy,
    addToCartCount,
    addToCartPercent,
    convertedRate,
    avgTimeDays,
    status: statuses[idx % statuses.length],
    revenue: addToCartCount * 450,
  };
});

export const WISHLIST_ITEMS = [...BASE_WISHLIST_ITEMS, ...GENERATED_ITEMS];
