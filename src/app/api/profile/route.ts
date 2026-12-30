import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getSupabasePublicEnv } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import { updateProfileSchema } from "@/lib/validation";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ profile: user });
}

export async function PATCH(request: NextRequest) {
  const { isConfigured } = getSupabasePublicEnv();
  if (!isConfigured) {
    return NextResponse.json(
      { error: "Supabase is not configured." },
      { status: 503 }
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = updateProfileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Please check your profile details.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const firstName = parsed.data.full_name.trim().split(/\s+/)[0] || "Member";

  const { data: updated, error } = await supabase
    .from("profiles")
    .upsert({
      id: user.id,
      email: user.email,
      full_name: parsed.data.full_name,
      first_name: firstName,
      phone: parsed.data.phone || null,
      neighborhood: parsed.data.neighborhood,
    })
    .select(
      "id, email, full_name, first_name, neighborhood, phone, avatar_url, verified, rating_avg, rating_count"
    )
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // Keep owner display name in sync on user's existing items.
  await supabase
    .from("items")
    .update({ owner_display_name: firstName })
    .eq("owner_id", user.id);

  return NextResponse.json({
    profile: {
      id: updated.id,
      email: updated.email,
      fullName: updated.full_name,
      firstName: updated.first_name,
      neighborhood: updated.neighborhood,
      phone: updated.phone,
      avatarUrl: updated.avatar_url,
      verified: Boolean(updated.verified),
      ratingAvg: Number(updated.rating_avg ?? 5.0),
      ratingCount: Number(updated.rating_count ?? 0),
    },
  });
}
