// app/api/hotel/route.js
import { NextResponse } from "next/server";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const hid = searchParams.get("hid");

  if (!hid) {
    return NextResponse.json(
      { error: "Missing hotel ID (hid)" },
      { status: 400 }
    );
  }

  // --- Step 1: Load environment variables ---
  const baseUrl = process.env.NEXT_PUBLIC_API_URL;
  const user = process.env.NEXT_PUBLIC_API_USER;
  const key = process.env.NEXT_PUBLIC_API_KEY;

  if (!baseUrl || !user || !key) {
    console.error("❌ Missing API credentials or URL in environment variables");
    return NextResponse.json(
      { error: "Server configuration error: Missing API credentials" },
      { status: 500 }
    );
  }

  // --- Step 2: Prepare API request ---
  const auth = Buffer.from(`${user}:${key}`).toString("base64");
  const url = `${baseUrl}/hotel/info/?data={"hid":${hid},"language":"en"}`;

  console.log(`🌍 Fetching hotel info from Worldota API: ${url}`);

  try {
    const res = await fetch(url, {
      headers: {
        Accept: "application/json",
        Authorization: `Basic ${auth}`,
      },
      cache: "no-store", // ensures fresh data each time
    });

    if (!res.ok) {
      const errorText = await res.text();
      console.error(`🔴 API error (Status: ${res.status}):`, errorText);
      return NextResponse.json(
        { error: `Failed to fetch from provider. Status: ${res.status}` },
        { status: res.status }
      );
    }

    const data = await res.json();
    const hotelData = data?.data;

    if (!hotelData) {
      return NextResponse.json(
        { error: "Invalid API response: missing data" },
        { status: 500 }
      );
    }

    console.log(`✅ Successfully fetched hotel ${hid}`);
    return NextResponse.json({ hotel: hotelData });
  } catch (err) {
    console.error("🔴 Error fetching hotel data:", err);
    return NextResponse.json(
      { error: "Failed to fetch hotel data" },
      { status: 500 }
    );
  }
}
