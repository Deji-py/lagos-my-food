// ProductsCard.tsx
import { Button } from "@/components/ui/button";
import StarRating from "@/components/ui/star-rating";
import { ShoppingCart } from "lucide-react";
import Image from "next/image";
import { Product } from "../data/product.types";

interface ProductsCardProps {
  product: Product;
}

function ProductsCard({ product }: ProductsCardProps) {
  const price = parseFloat(product.base_selling_price);

  return (
    <div className="border rounded-lg flex flex-col sm:rounded-xl lg:rounded-2xl w-full font-body space-y-3 sm:space-y-4 p-3 sm:p-4  h-full lg:min-w-72">
      <Image
        className="aspect-square bg-muted w-full h-24 sm:w-full rounded-xl sm:h-28 lg:w-full lg:h-36 object-cover"
        src={
          product.image_url ||
          "https://ucarecdn.com/016d30cd-5968-4803-8dbb-42852a46b378/image3.png"
        }
        alt={product.product_name}
        width={500}
        height={500}
      />

      <div className="flex flex-col flex-1  sm:gap-3">
        <div>
          <span className="text-xs sm:text-sm text-muted-foreground">
            {product.category}
          </span>
          <h3 className="font-display font-semibold text-sm sm:text-base lg:text-lg">
            {product.product_name}
          </h3>
          <StarRating showLabel size="sm" rating={4.3} readOnly />
        </div>

        <div className="flex flex-col flex-1 gap-2">
          <div className="flex flex-col  pt-2 sm:pt-3 items-start  justify-between gap-2 sm:gap-3">
            <div className="text-lg sm:text-xl  font-bold font-display">
              ₦{price.toLocaleString()}{" "}
              <span className="text-xs sm:text-sm font-medium line-through text-muted-foreground/70">
                ₦{(price * 2).toLocaleString()}
              </span>
            </div>

            <Button
              className="h-9 px-3 sm:px-4 lg:px-5 bg-[#9CFF6C] hover:bg-[#8be65e] text-[#136B3B] font-semibold text-xs sm:text-sm w-full "
              size="sm"
            >
              Add <ShoppingCart className="w-3 h-3 sm:w-4 sm:h-4 ml-1" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProductsCard;
