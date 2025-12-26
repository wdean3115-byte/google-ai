import { SignUp } from "@clerk/nextjs";
import Main from "../app/main/index";
export default function Page() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50">
      <SignUp path="/sign-up" />
      <Main/>
    </div>
  );
}
