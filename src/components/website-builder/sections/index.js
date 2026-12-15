import HeroSection from "./HeroSection";
import CategoriesSection from "./CategoriesSection";
import FeaturedProductsSection from "./FeaturedProductsSection";
import BannerSection from "./BannerSection";
import TestimonialsSection from "./TestimonialsSection";
import FooterSection from "./FooterSection";

/**
 * Registry mapping section.type -> React component.
 * Adding a new section type = one new file + one entry here.
 */
export const SECTION_REGISTRY = {
  hero: HeroSection,
  categories: CategoriesSection,
  featured_products: FeaturedProductsSection,
  banner: BannerSection,
  testimonials: TestimonialsSection,
  footer: FooterSection,
};
