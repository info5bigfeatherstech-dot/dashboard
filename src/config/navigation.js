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
      { id: "home", label: "Home", href: "/home" },
      { id: "orders", label: "Orders", href: "/orders" },
    ],
  },
  {
    id: "catalog",
    label: "Catalog / Products",
    icon: Package,
    children: [
      { id: "products", label: "Products", href: "/catalog/products" },
      { id: "collections", label: "Collections", href: "/catalog/collections" },
      { id: "reviews", label: "Customer Reviews", href: "/catalog/reviews" },
      { id: "wishlists", label: "Wishlists", href: "/catalog/wishlists", badge: "New" },
    ],
  },
  {
    id: "grow",
    label: "Grow",
    icon: TrendingUp,
    href: "/grow",
  },
  {
    id: "utilities",
    label: "Utilities",
    icon: Wrench,
    href: "/utilities",
  },
  {
    id: "website",
    label: "Website",
    icon: Globe,
    children: [
      { id: "templates", label: "Templates", href: "/website/templates" },
      { id: "pages", label: "Pages", href: "/website/pages" },
      { id: "customize", label: "Customize", href: "/website/customize" },
    ],
  },
  {
    id: "ecommerce",
    label: "eCommerce",
    icon: ShoppingBag,
    href: "/ecommerce",
  },
  {
    id: "marketing",
    label: "Marketing",
    icon: Megaphone,
    href: "/marketing",
  },
  {
    id: "customers",
    label: "Customers",
    icon: Users,
    href: "/customers",
  },
  {
    id: "settings",
    label: "Settings",
    icon: Settings,
    href: "/settings",
  },
];
