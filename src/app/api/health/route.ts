import { NextResponse } from "next/server";
import { getSupabasePublicEnv } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  const { isConfigured, url } = getSupabasePublicEnv();
  if (!isConfigured) {
    return NextResponse.json(
      {
        ok: false,
        supabaseConfigured: false,
        schemaReady: false,
        message:
          "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in .env.local.",
      },
      { status: 503 }
    );
  }

  try {
    const supabase = await createClient();
    const { count, error } = await supabase
      .from("items")
      .select("id", { count: "exact", head: true });

    const projectHost = new URL(url).host;

    if (error) {
      return NextResponse.json(
        {
          ok: true,
          supabaseConfigured: true,
          projectHost,
          schemaReady: false,
          errorCode: error.code,
          message:
            "Connected to Supabase, but tables are not created yet. Run supabase/migrations/0001_initial_schema.sql in the Supabase SQL Editor.",
        },
        { status: 200 }
      );
    }

    return NextResponse.json({
      ok: true,
      supabaseConfigured: true,
      projectHost,
      schemaReady: true,
      itemsCount: count ?? 0,
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        supabaseConfigured: true,
        schemaReady: false,
        message: err instanceof Error ? err.message : "Health check failed.",
      },
      { status: 500 }
    );
  }
}
