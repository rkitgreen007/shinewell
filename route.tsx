import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const salon = searchParams.get("salon");
  const date = searchParams.get("date");

  if (!salon || !date) {
    return NextResponse.json({ occupiedSlots: [] });
  }

  const domain = process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN;
  const adminToken = process.env.SHOPIFY_ADMIN_ACCESS_TOKEN;

  // Fallback if Admin token isn't configured yet
  if (!domain || !adminToken) {
    return NextResponse.json({ occupiedSlots: ["11:00", "15:30"] });
  }

  try {
    const res = await fetch(
      `https://${domain}/admin/api/2025-01/orders.json?status=any&limit=50`,
      {
        headers: {
          "X-Shopify-Access-Token": adminToken,
          "Content-Type": "application/json",
        },
        cache: "no-store",
      }
    );

    const data = await res.json();
    const occupiedSlots: string[] = [];

    for (const order of data.orders || []) {
      for (const item of order.line_items || []) {
        const props = Object.fromEntries(
          (item.properties || []).map((p: any) => [p.name, p.value])
        );
        if (props["_Salone"] === salon && props["_Data"] === date && props["_Ora"]) {
          occupiedSlots.push(props["_Ora"]);
        }
      }
    }

    return NextResponse.json({ occupiedSlots });
  } catch (error) {
    console.error("Error fetching booked slots:", error);
    return NextResponse.json({ occupiedSlots: [] });
  }
}
