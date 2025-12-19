import Image from "next/image";
import logo from "@/public/logo.png";
import { RegisterForm } from "@/features/auth/ui/signup-form";

export default function SignupPage() {
  return (
    <div className="grid h-svh  overflow-hidden  lg:grid-cols-12">
      <div className="flex col-span-9 h-full overflow-y-auto flex-col gap-4 p-6 md:p-10">
        <div className="flex flex-1 flex-col relative   items-center justify-center">
          <div className="flex justify-center lg:absolute gap-2 mb-6 top-0 md:justify-start left-0">
            <Image
              src={logo}
              alt="my-lagos-food-app"
              width={600}
              className=" w-34"
              height={600}
            />
          </div>
          <div className="w-full max-w-sm">
            <RegisterForm />
          </div>
        </div>
      </div>
      <div className=" relative bg-black col-span-3  hidden lg:block">
        <Image
          src="https://images.unsplash.com/photo-1741599943800-51ce40c4ad3b?q=80&w=687&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
          alt="Image"
          fill
          objectFit="cover"
          className="absolute  opacity-60  inset-0 h-full w-full object-cover dark:brightness-[0.2] dark:grayscale"
        />
      </div>
    </div>
  );
}
