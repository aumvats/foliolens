import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { name, holdings } = body;

    if (name !== undefined && (typeof name !== "string" || name.length > 100)) {
      return NextResponse.json({ error: "Invalid portfolio name" }, { status: 400 });
    }

    if (holdings !== undefined) {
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
    }

    const { data, error } = await supabase
      .from("portfolios")
      .update({ name, holdings, updated_at: new Date().toISOString() })
      .eq("id", id)
      .eq("user_id", user.id)
      .select()
      .single();

    if (error) {
      console.error("Portfolio update error:", error);
      return NextResponse.json(
        { error: "Failed to update portfolio" },
        { status: 500 }
      );
    }

    return NextResponse.json(data);
  } catch (err) {
    console.error("Portfolio update error:", err);
    return NextResponse.json(
      { error: "Failed to update portfolio" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { error } = await supabase
      .from("portfolios")
      .delete()
      .eq("id", id)
      .eq("user_id", user.id);

    if (error) {
      console.error("Portfolio delete error:", error);
      return NextResponse.json(
        { error: "Failed to delete portfolio" },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Portfolio delete error:", err);
    return NextResponse.json(
      { error: "Failed to delete portfolio" },
      { status: 500 }
    );
  }
}
