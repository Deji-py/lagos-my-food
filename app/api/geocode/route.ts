import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const lat = searchParams.get("lat");
  const lng = searchParams.get("lng");

  if (!lat || !lng) {
    return NextResponse.json(
      { error: "lat and lng are required" },
      { status: 400 },
    );
  }

  try {
    const url = new URL("https://nominatim.openstreetmap.org/reverse");
    url.searchParams.set("lat", lat);
    url.searchParams.set("lon", lng);
    url.searchParams.set("format", "json");
    url.searchParams.set("addressdetails", "1");

    const res = await fetch(url.toString(), {
      headers: {
        "User-Agent": "MyLagosFoodApp/1.0 (contact@mylagosfood.com)",
        "Accept-Language": "en",
      },
    });

    if (!res.ok) {
      return NextResponse.json(
        { error: "Nominatim error" },
        { status: res.status },
      );
    }

    const data = await res.json();

    if (data.error) {
      return NextResponse.json({ error: data.error }, { status: 400 });
    }

    const addr = data.address ?? {};
    const city = addr.city || addr.town || addr.village || addr.county || "";
    const state = addr.state || "";

    const parts = [
      addr.road || addr.pedestrian || addr.suburb,
      city,
      state,
    ].filter(Boolean);

    const address = parts.length > 0 ? parts.join(", ") : data.display_name;

    return NextResponse.json({
      address,
      city,
      state,
    });
  } catch (err) {
    console.error("[geocode] error:", err);
    return NextResponse.json({ error: "Geocoding failed" }, { status: 500 });
  }
}
