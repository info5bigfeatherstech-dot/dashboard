export const HOME_OVERVIEW = {
  stats: [
    { label: "Today's Revenue", value: 42650, isCurrency: true, tooltip: "Gross sales recorded today" },
    { label: "Pending Orders", value: 18, tooltip: "Orders awaiting fulfillment" },
    { label: "Store Visits", value: 2840, tooltip: "Unique storefront sessions today" },
    { label: "Conversion Rate", value: "3.42%", tooltip: "Orders divided by store sessions" },
  ],
  recentActivity: [
    { id: "act-1", title: "Order #ORD-10482 delivered", detail: "Aarav Sharma • Bengaluru", time: "12 mins ago", status: "DELIVERED" },
    { id: "act-2", title: "New product review submitted", detail: "Classic Cotton Kurta Set (5★)", time: "45 mins ago", status: "PUBLISHED" },
    { id: "act-3", title: "Low stock alert: Brass Table Lamp", detail: "Only 9 units remaining", time: "2 hours ago", status: "LOW-STOCK" },
    { id: "act-4", title: "New customer signup", detail: "Kabir Mehta • Mumbai", time: "4 hours ago", status: "ACTIVE" },
  ],
};

export const GROW_DATA = {
  stats: [
    { label: "Traffic Growth", value: "+24.8%", tooltip: "Month-over-month organic traffic change" },
    { label: "Repeat Buyer Rate", value: "34.6%", tooltip: "Customers with 2+ orders" },
    { label: "Avg. Order Value", value: 2140, isCurrency: true, tooltip: "Mean cart value per order" },
    { label: "Abandoned Cart Recovery", value: 18450, isCurrency: true, tooltip: "Revenue recovered via reminders" },
  ],
  recommendations: [
    { id: "gr-1", channel: "WhatsApp Cart Recovery", impact: "High", estRevenue: "₹28,000 / mo", status: "ACTIVE" },
    { id: "gr-2", channel: "Wishlist Back-in-Stock Alerts", impact: "Medium", estRevenue: "₹14,500 / mo", status: "PENDING" },
    { id: "gr-3", channel: "Bundle & Save Discounts", impact: "High", estRevenue: "₹32,000 / mo", status: "DRAFT" },
  ],
};

export const UTILITIES_DATA = [
  { id: "ut-1", name: "Bulk CSV Product Importer", category: "Catalog", lastRun: "2026-12-12", status: "ACTIVE" },
  { id: "ut-2", name: "GST Invoice Generator", category: "Billing", lastRun: "2026-12-14", status: "ACTIVE" },
  { id: "ut-3", name: "Barcode & SKU Label Print", category: "Inventory", lastRun: "2026-12-09", status: "ACTIVE" },
  { id: "ut-4", name: "Automated Image Optimizer", category: "Media", lastRun: "2026-12-11", status: "PENDING" },
];

export const ECOMMERCE_DATA = {
  stats: [
    { label: "Active Channels", value: 3, tooltip: "Web storefront, WhatsApp Catalog, Instagram Shop" },
    { label: "Online Payments", value: "78%", tooltip: "Prepaid UPI, cards, and netbanking share" },
    { label: "COD Orders", value: "22%", tooltip: "Cash-on-delivery order share" },
    { label: "Avg. Dispatch Time", value: "14 hrs", tooltip: "Average time from order to pickup" },
  ],
  channels: [
    { id: "ch-1", name: "Web Storefront", domain: "showroom.example.in", orders: 980, status: "ACTIVE" },
    { id: "ch-2", name: "WhatsApp Commerce", domain: "+91 98000 11223", orders: 214, status: "ACTIVE" },
    { id: "ch-3", name: "Instagram Shop", domain: "@digitalshowroom.in", orders: 90, status: "PENDING" },
  ],
};

export const MARKETING_DATA = {
  stats: [
    { label: "Active Campaigns", value: 4, tooltip: "Currently running promotions and coupons" },
    { label: "Coupon Redemptions", value: 312, tooltip: "Total promo codes applied this month" },
    { label: "Campaign Revenue", value: 186400, isCurrency: true, tooltip: "Attributed sales from campaigns" },
    { label: "Email Open Rate", value: "41.2%", tooltip: "Average open rate across newsletters" },
  ],
  campaigns: [
    { id: "mk-1", name: "FESTIVE15", type: "15% Off Coupon", redemptions: 184, revenue: 98400, status: "ACTIVE" },
    { id: "mk-2", name: "FREESHIP", type: "Free Shipping > ₹999", redemptions: 128, revenue: 88000, status: "ACTIVE" },
    { id: "mk-3", name: "WELCOME10", type: "First Order Discount", redemptions: 64, revenue: 29500, status: "DRAFT" },
  ],
};

export const STORE_SETTINGS = {
  storeName: "Digital Showroom",
  supportEmail: "support@digitalshowroom.in",
  currency: "INR (₹)",
  timezone: "Asia/Kolkata (IST)",
  enableWishlist: true,
  enableCod: true,
  autoConfirmOrders: false,
};
