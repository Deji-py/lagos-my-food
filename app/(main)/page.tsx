import SubscriptionAdCard from "@/components/shared/subscriptionadcard";
import NearbyMarket from "@/features/depot-market/ui/nearby-market";
import CTASection from "@/features/homepage/CTA-Section";
import HeroSection from "@/features/homepage/HeroSection";
import NearbyProducts from "@/features/products/ui/nearby-products";

function page() {
  return (
    <div className=" w-full  ">
      <HeroSection />
      <NearbyMarket />
      <NearbyProducts />
      <CTASection />
      <SubscriptionAdCard />
    </div>
  );
}

export default page;
