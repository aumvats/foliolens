import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { data, error } = await supabase
      .from("portfolios")
      .select("*")
      .eq("user_id", user.id)
      .order("updated_at", { ascending: false });

    if (error) {
      console.error("Portfolio fetch error:", error);
      return NextResponse.json(
        { error: "Failed to load portfolios" },
        { status: 500 }
      );
    }

    return NextResponse.json(data);
  } catch (err) {
    console.error("Portfolio list error:", err);
    return NextResponse.json(
      { error: "Failed to load portfolios" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { name = "My Portfolio", holdings } = body;

    if (typeof name !== "string" || name.length > 100) {
      return NextResponse.json({ error: "Invalid portfolio name" }, { status: 400 });
    }

    if (!Array.isArray(holdings) || holdings.length === 0) {
      return NextResponse.json({ error: "Holdings are required" }, { status: 400 });
    }

    for (const h of holdings) {
      if (typeof h.ticker !== "string" || !/^[A-Za-z]{1,5}$/.test(h.ticker)) {
        return NextResponse.json({ error: `Invalid ticker: ${String(h.ticker).slice(0, 10)}` }, { status: 400 });
      }
      if (typeof h.shares !== "number" || !isFinite(h.shares) || h.shares <= 0) {
        return NextResponse.json({ error: `Invalid shares for ${h.ticker}` }, { status: 400 });
      }
    }

    // Hard limit of 5 portfolios for all users (plan-based limits not yet implemented)
    const { count } = await supabase
      .from("portfolios")
      .select("*", { count: "exact", head: true })
      .eq("user_id", user.id);

    if (count !== null && count >= 5) {
      return NextResponse.json(
        { error: "Portfolio limit reached (5). Delete one or upgrade." },
        { status: 403 }
      );
    }

    const { data, error } = await supabase
      .from("portfolios")
      .insert({ user_id: user.id, name, holdings })
      .select()
      .single();

    if (error) {
      console.error("Portfolio create error:", error);
      return NextResponse.json(
        { error: "Failed to save portfolio" },
        { status: 500 }
      );
    }

    return NextResponse.json(data, { status: 201 });
  } catch (err) {
    console.error("Portfolio create error:", err);
    return NextResponse.json(
      { error: "Failed to save portfolio" },
      { status: 500 }
    );
  }
}
