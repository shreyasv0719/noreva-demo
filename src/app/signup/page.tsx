import type { Metadata } from "next";
import { AuthScreen } from "@/components/AuthScreen";

export const metadata: Metadata = { title: "Create Account" };

export default function SignupPage() {
  return <AuthScreen mode="signup" />;
}
