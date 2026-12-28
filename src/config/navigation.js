import {
  Home,
  Package,
  TrendingUp,
  Wrench,
  Globe,
  ShoppingBag,
  Megaphone,
  Users,
  Settings,
} from "lucide-react";

/**
 * Single source of truth for sidebar navigation.
 * Adding or removing a tab only requires editing this array.
 */
export const NAVIGATION_ITEMS = [
  {
    id: "home-orders",
    label: "Home / Orders",
    icon: Home,
    children: [
      { id: "home", label: "Home", href: "/admin/home" },
      { id: "orders", label: "Orders", href: "/admin/orders" },
    ],
  },
  {
    id: "catalog",
    label: "Catalog / Products",
    icon: Package,
    children: [
      { id: "products", label: "Products", href: "/admin/catalog/products" },
      { id: "archived", label: "Archived", href: "/admin/catalog/archived" },
      { id: "collections", label: "Collections", href: "/admin/catalog/collections" },
      { id: "reviews", label: "Customer Reviews", href: "/admin/catalog/reviews" },
      { id: "wishlists", label: "Wishlists", href: "/admin/catalog/wishlists", badge: "New" },
    ],
  },
  {
    id: "grow",
    label: "Grow",
    icon: TrendingUp,
    href: "/admin/grow",
  },
  {
    id: "utilities",
    label: "Utilities",
    icon: Wrench,
    href: "/admin/utilities",
  },
  {
    id: "website",
    label: "Website",
    icon: Globe,
    children: [
      { id: "templates", label: "Templates", href: "/admin/website/templates" },
      { id: "pages", label: "Pages", href: "/admin/website/pages" },
      { id: "customize", label: "Customize", href: "/admin/website/customize" },
    ],
  },
  {
    id: "ecommerce",
    label: "eCommerce",
    icon: ShoppingBag,
    href: "/admin/ecommerce",
  },
  {
    id: "marketing",
    label: "Marketing",
    icon: Megaphone,
    href: "/admin/marketing",
  },
  {
    id: "customers",
    label: "Customers",
    icon: Users,
    href: "/admin/customers",
  },
  {
    id: "settings",
    label: "Settings",
    icon: Settings,
    href: "/admin/settings",
  },
];
