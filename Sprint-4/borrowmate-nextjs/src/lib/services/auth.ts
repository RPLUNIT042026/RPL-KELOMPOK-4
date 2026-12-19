import { cache } from "react";
import { redirect } from "next/navigation";
import { NextResponse } from "next/server";
import type { Profile } from "@/lib/domain/types";
import { createServerSupabase } from "@/lib/supabase/server";

export function displayName(profile: Pick<Profile, "full_name" | "username">): string {
  return profile.full_name || profile.username;
}

export const getSessionProfile = cache(async (): Promise<Profile | null> => {
  const supabase = await createServerSupabase();
  // Middleware already validates & refreshes the session via getUser().
  // Reading getSession() here avoids a duplicate external Auth HTTP round-trip on every page load.
  const {
    data: { session },
  } = await supabase.auth.getSession();
  const user = session?.user;
  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (!profile || !profile.is_active) return null;
  return profile as Profile;
});

export async function requirePageUser(): Promise<Profile> {
  const profile = await getSessionProfile();
  if (!profile) redirect("/masuk");
  return profile;
}

export async function requirePageAdmin(): Promise<Profile> {
  const profile = await requirePageUser();
  if (profile.role !== "admin") redirect("/");
  return profile;
}

export async function requireApiUser(): Promise<
  { profile: Profile; error?: never } | { profile?: never; error: NextResponse }
> {
  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return {
      error: NextResponse.json({ error: "Silakan masuk terlebih dahulu." }, { status: 401 }),
    };
  }
  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (!profile || !profile.is_active) {
    return {
      error: NextResponse.json({ error: "Silakan masuk terlebih dahulu." }, { status: 401 }),
    };
  }
  return { profile: profile as Profile };
}

export async function requireApiAdmin(): Promise<
  { profile: Profile; error?: never } | { profile?: never; error: NextResponse }
> {
  const res = await requireApiUser();
  if (res.error) return res;
  if (res.profile.role !== "admin") {
    return {
      error: NextResponse.json({ error: "Akses khusus admin." }, { status: 403 }),
    };
  }
  return res;
}
