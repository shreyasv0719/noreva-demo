import "server-only";
import { createServerSupabase } from "./supabase/server";

export interface AuthenticatedProfile {
  id: string;
  email: string;
  full_name: string | null;
  phone: string | null;
  avatar_url: string | null;
  role: "customer" | "admin";
}

export async function getCurrentUserProfile(): Promise<AuthenticatedProfile | null> {
  const supabase = await createServerSupabase();
  if (!supabase) return null;

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, email, full_name, phone, avatar_url, role")
    .eq("id", user.id)
    .single();

  if (!profile) {
    return {
      id: user.id,
      email: user.email || "",
      full_name:
        (user.user_metadata?.full_name as string) ||
        (user.user_metadata?.name as string) ||
        "",
      phone: null,
      avatar_url:
        (user.user_metadata?.avatar_url as string) ||
        (user.user_metadata?.picture as string) ||
        null,
      role: "customer",
    };
  }

  return profile as AuthenticatedProfile;
}

export async function requireAdminProfile(): Promise<AuthenticatedProfile | null> {
  const profile = await getCurrentUserProfile();
  if (!profile || profile.role !== "admin") return null;
  return profile;
}

