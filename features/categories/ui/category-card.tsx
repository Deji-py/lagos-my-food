import Image from "next/image";

function CategoryCard({ category }: { category: string }) {
  return (
    <div className=" p-6 pb-4 bg-muted w-full  cursor-pointer group rounded-2xl space-y-1  flex flex-col justify-center items-center">
      {/* Catgory Image */}
      <div className="  aspect-square w-24  relative ">
        <Image
          alt="image"
          src="https://ucarecdn.com/85a7b45f-915f-47c1-af70-6e03adb7d69b/Pngtreejuicyfruitsandvitaminsnatural_162596401.png"
          width={500}
          height={500}
          className="w-full   group-hover:scale-105 transition-all duration-500 h-full object-contain"
        />
      </div>
      <p className=" text-sm text-center text-muted-foreground  group-hover:text-foreground">
        {category}
      </p>
    </div>
  );
}

export default CategoryCard;
