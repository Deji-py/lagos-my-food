"use client";
import Image from "next/image";
import Link from "next/link";
import logo from "@/public/logo.png";
import { useAuthStore } from "@/features/auth/state/auth.store";
import { useRouteGuard } from "@/hooks/use-route-guard";

function AuthLayout({ children }: { children: React.ReactNode }) {
  const isInitialized = useAuthStore((state) => state.isInitialized);
  useRouteGuard({ type: "public" });

  // Show loading state while store is hydrating
  if (!isInitialized) {
    return (
      <div className=" flex h-screen w-screen flex-col justify-center items-center">
        <div className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-solid border-current border-r-transparent align-[-0.125em] motion-reduce:animate-[spin_1.5s_linear_infinite]" />
      </div>
    );
  }
  return (
    <div className="grid h-svh overflow-hidden   lg:grid-cols-12">
      <div className="flex col-span-9 h-full overflow-y-auto flex-col gap-4 p-2 md:p-10 hidescrollbar">
        <div className="flex  lg:sticky top-0 justify-center gap-2 md:justify-start">
          <Image
            src={logo}
            alt="my-lagos-food-app"
            width={600}
            className=" w-34"
            height={600}
          />
        </div>
        <div className="flex flex-1 flex-col items-center justify-center">
          <div className="w-full max-w-100  bg-card p-6 rounded-2xl">
            {children}
          </div>
          <div className="text-center mt-8 w-full  flex gap-4 justify-center items-center text-xs">
            <Link href="#" className="underline-offset-4 text-muted-foreground">
              Privacy Policy
            </Link>
            <span className="text-muted-foreground">{" • "}</span>
            <Link href="#" className="underline-offset-4 text-muted-foreground">
              Terms of Service
            </Link>
          </div>
        </div>
      </div>
      <div className=" relative bg-black col-span-3  hidden lg:block">
        <Image
          src="https://images.unsplash.com/photo-1550989460-0adf9ea622e2?q=80&w=687&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
          alt="Image"
          fill
          objectFit="cover"
          className="absolute  opacity-60  inset-0 h-full w-full object-cover dark:brightness-[0.2] dark:neutralscale"
        />
      </div>
    </div>
  );
}

export default AuthLayout;
