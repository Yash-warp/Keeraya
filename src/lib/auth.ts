import { getSupabasePublicEnv } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import type { SafeUser } from "@/lib/types";

export async function getCurrentUser(): Promise<SafeUser | null> {
  const { isConfigured } = getSupabasePublicEnv();
  if (!isConfigured) return null;

  try {
    const supabase = await createClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) return null;

    const { data: profile } = await supabase
      .from("profiles")
      .select(
        "id, email, full_name, first_name, neighborhood, phone, avatar_url, verified, rating_avg, rating_count"
      )
      .eq("id", user.id)
      .maybeSingle();

    const metaName =
      typeof user.user_metadata?.full_name === "string"
        ? user.user_metadata.full_name
        : typeof user.user_metadata?.name === "string"
          ? user.user_metadata.name
          : user.email?.split("@")[0] || "Member";

    const fullName = profile?.full_name || metaName;
    const firstName =
      profile?.first_name || fullName.trim().split(/\s+/)[0] || "Member";

    return {
      id: user.id,
      email: profile?.email ?? user.email ?? null,
      fullName,
      firstName,
      neighborhood: profile?.neighborhood || "Pune",
      phone: profile?.phone ?? null,
      avatarUrl:
        profile?.avatar_url ??
        (typeof user.user_metadata?.avatar_url === "string"
          ? user.user_metadata.avatar_url
          : null),
      verified: Boolean(profile?.verified || user.email_confirmed_at),
      ratingAvg: Number(profile?.rating_avg ?? 5.0),
      ratingCount: Number(profile?.rating_count ?? 0),
    };
  } catch {
    return null;
  }
}

export async function getSavedItemIds(userId: string | null): Promise<string[]> {
  if (!userId) return [];
  const { isConfigured } = getSupabasePublicEnv();
  if (!isConfigured) return [];

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("saved_items")
      .select("item_id")
      .eq("user_id", userId);

    if (error || !data) return [];
    return data.map((row) => row.item_id as string);
  } catch {
    return [];
  }
}
