import LatestCategory from "@/features/categories/ui/latest-categories";
import NearbyMarket from "@/features/depot-market/ui/nearby-market";
import CTASection from "@/features/homepage/CTA-Section";
import HeroSection from "@/features/homepage/HeroSection";
import NearbyProducts from "@/features/products/ui/nearby-products";

function page() {
  return (
    <div>
      <HeroSection />
      <LatestCategory />
      <NearbyMarket />
      <NearbyProducts />
      <CTASection />
    </div>
  );
}

export default page;
