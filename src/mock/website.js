export const WEBSITE_TEMPLATES = [
  {
    id: "modern",
    name: "Modern Minimal",
    category: "Fashion & Lifestyle",
    description: "Clean editorial grid with generous whitespace and bold typography.",
    previewColor: "#EFF6FF",
    accentColor: "#2563EB",
  },
  {
    id: "artisan",
    name: "Artisan Craft",
    category: "Home & Decor",
    description: "Warm, story-driven layout built for handcrafted and ceramic goods.",
    previewColor: "#FEF3C7",
    accentColor: "#B45309",
  },
  {
    id: "techstore",
    name: "TechPulse",
    category: "Electronics",
    description: "High-contrast product showcase tailored for gadgets and audio.",
    previewColor: "#F3F4F6",
    accentColor: "#111827",
  },
  {
    id: "botanical",
    name: "Botanical",
    category: "Wellness & Beauty",
    description: "Soft organic spacing with calm greens and ingredient highlights.",
    previewColor: "#DCFCE7",
    accentColor: "#15803D",
  },
  {
    id: "luxe",
    name: "Atelier Luxe",
    category: "Jewelry & Ethnic",
    description: "Serif-forward luxury storefront with full-bleed campaign banners.",
    previewColor: "#FCE7F3",
    accentColor: "#9D174D",
  },
  {
    id: "express",
    name: "QuickMart Express",
    category: "D2C Essentials",
    description: "Conversion-first catalog layout with prominent category pills.",
    previewColor: "#E0E7FF",
    accentColor: "#4338CA",
  },
];

export const DEFAULT_SECTION_TEMPLATES = {
  hero: {
    type: "hero",
    label: "Hero Banner",
    props: {
      heading: "Crafted for Everyday Living",
      subheading: "Discover our curated collection of apparel, homeware, and essentials.",
      buttonLabel: "Shop Collection",
      buttonLink: "/shop",
      mediaType: "image",
      images: [
        "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1200&h=600&fit=crop",
      ],
      videoUrl: "",
      variant: "centered",
    },
  },
  categories: {
    type: "categories",
    label: "Categories",
    props: {
      heading: "Shop by Category",
      items: "Apparel, Home & Living, Accessories, Electronics",
      variant: "grid",
    },
  },
  featured_products: {
    type: "featured_products",
    label: "Featured Products",
    props: {
      heading: "Bestsellers",
      subheading: "Customer favorites updated weekly",
      variant: "4-col",
    },
  },
  banner: {
    type: "banner",
    label: "Promo Banner",
    props: {
      heading: "Festive Season Sale — Flat 15% Off",
      subheading: "Use code FESTIVE15 at checkout on orders above ₹1,499.",
      buttonLabel: "Claim Offer",
      buttonLink: "/shop",
      variant: "accent",
    },
  },
  testimonials: {
    type: "testimonials",
    label: "Testimonials",
    props: {
      heading: "Loved by 10,000+ Shoppers",
      quote: "The fabric quality and packaging exceeded my expectations. Delivery was super fast!",
      author: "Aarav S., Bengaluru",
      variant: "card",
    },
  },
  footer: {
    type: "footer",
    label: "Footer",
    props: {
      brandName: "Verve & Co.",
      tagline: "Thoughtfully designed products for modern living.",
      copyright: "© 2026 Verve & Co. All rights reserved.",
      variant: "simple",
    },
  },
};

export const INITIAL_WEBSITE_CONFIG = {
  template: "modern",
  theme: {
    brandName: "DigiVentureX",
    logoUrl: "",
    primaryColor: "#0B245B",
    backgroundColor: "#FFFFFF",
    fontFamily: "Inter",
    radius: 8,
    navLinks: [
      { label: "Home", href: "/" },
      { label: "Shop", href: "/shop" },
      { label: "Wishlist", href: "/wishlist" },
      { label: "Profile", href: "/profile" },
    ],
  },
  pages: [
    {
      id: "page-home",
      name: "Home",
      slug: "/",
      status: "PUBLISHED",
      updatedAt: "2026-12-14",
      sections: [
        { id: "sec-1", type: "hero", visible: true, props: { ...DEFAULT_SECTION_TEMPLATES.hero.props } },
        { id: "sec-2", type: "categories", visible: true, props: { ...DEFAULT_SECTION_TEMPLATES.categories.props } },
        { id: "sec-3", type: "featured_products", visible: true, props: { ...DEFAULT_SECTION_TEMPLATES.featured_products.props } },
        { id: "sec-4", type: "banner", visible: true, props: { ...DEFAULT_SECTION_TEMPLATES.banner.props } },
        { id: "sec-5", type: "testimonials", visible: true, props: { ...DEFAULT_SECTION_TEMPLATES.testimonials.props } },
        { id: "sec-6", type: "footer", visible: true, props: { ...DEFAULT_SECTION_TEMPLATES.footer.props } },
      ],
    },
    {
      id: "page-about",
      name: "About",
      slug: "/about",
      status: "PUBLISHED",
      updatedAt: "2026-12-10",
      sections: [
        {
          id: "sec-about-1",
          type: "hero",
          visible: true,
          props: {
            ...DEFAULT_SECTION_TEMPLATES.hero.props,
            heading: "Our Story",
            subheading: "Born in Bengaluru with a mission to bring timeless design to everyday essentials.",
            buttonLabel: "Explore Catalog",
          },
        },
        { id: "sec-about-2", type: "footer", visible: true, props: { ...DEFAULT_SECTION_TEMPLATES.footer.props } },
      ],
    },
    {
      id: "page-contact",
      name: "Contact",
      slug: "/contact",
      status: "PUBLISHED",
      updatedAt: "2026-12-08",
      sections: [
        {
          id: "sec-contact-1",
          type: "banner",
          visible: true,
          props: {
            ...DEFAULT_SECTION_TEMPLATES.banner.props,
            heading: "Get in Touch",
            subheading: "Reach us at support@digitalshowroom.in or call +91 80 4000 1234.",
            buttonLabel: "Email Support",
          },
        },
        { id: "sec-contact-2", type: "footer", visible: true, props: { ...DEFAULT_SECTION_TEMPLATES.footer.props } },
      ],
    },
    {
      id: "page-shop",
      name: "Shop",
      slug: "/shop",
      status: "PUBLISHED",
      updatedAt: "2026-12-12",
      sections: [
        { id: "sec-shop-1", type: "categories", visible: true, props: { ...DEFAULT_SECTION_TEMPLATES.categories.props } },
        { id: "sec-shop-2", type: "featured_products", visible: true, props: { ...DEFAULT_SECTION_TEMPLATES.featured_products.props, heading: "All Products" } },
        { id: "sec-shop-3", type: "footer", visible: true, props: { ...DEFAULT_SECTION_TEMPLATES.footer.props } },
      ],
    },
    {
      id: "page-policy",
      name: "Policy",
      slug: "/policy",
      status: "DRAFT",
      updatedAt: "2026-12-01",
      sections: [
        {
          id: "sec-pol-1",
          type: "hero",
          visible: true,
          props: {
            ...DEFAULT_SECTION_TEMPLATES.hero.props,
            heading: "Shipping & Returns Policy",
            subheading: "Free shipping above ₹999. Easy 14-day returns on all unworn items.",
            buttonLabel: "Back to Home",
          },
        },
      ],
    },
  ],
};
