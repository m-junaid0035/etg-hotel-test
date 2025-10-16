import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import crypto from "crypto";

const CACHE_FILE = path.join(process.cwd(), "hotelsCache.json");

function getCacheKey({ checkin, checkout, guests, rooms, limit }) {
  const raw = JSON.stringify({ checkin, checkout, guests, rooms, limit });
  return crypto.createHash("md5").update(raw).digest("hex");
}

export async function POST(req) {
  try {
    const body = await req.json();
    const { checkin, checkout, guests, rooms, limit = 10 } = body;
    const REGION_ID = 6035025;

    const cacheKey = getCacheKey({ checkin, checkout, guests, rooms, limit });

    // --- Load cache from file ---
    let cache = {};
    if (fs.existsSync(CACHE_FILE)) {
      cache = JSON.parse(fs.readFileSync(CACHE_FILE, "utf-8") || "{}");
    }

    // ✅ Check if we already have cached data for these parameters
    if (cache[cacheKey]?.hotels?.length > 0) {
      console.log("✅ Returning hotels from cache for key:", cacheKey);
      return NextResponse.json(cache[cacheKey]);
    }

    // --- Prepare payload ---
    const payload = {
      region_id: REGION_ID,
      checkin,
      checkout,
      guests: guests.map((g) => ({
        adults: g.adults,
        children: g.children.length > 0 && g.children[0] > 0 ? g.children : [],
      })),
      rooms,
      currency: "GBP",
      language: "en",
      limit,
    };

    const baseUrl = process.env.NEXT_PUBLIC_API_URL;
    const user = process.env.NEXT_PUBLIC_API_USER;
    const key = process.env.NEXT_PUBLIC_API_KEY;

    if (!baseUrl || !user || !key) {
      console.error("❌ Missing API credentials or URL");
      return NextResponse.json(
        { error: "Missing API credentials" },
        { status: 500 }
      );
    }

    const auth = `Basic ${Buffer.from(`${user}:${key}`).toString("base64")}`;

    // --- Step 1: Fetch hotels ---
    const res = await fetch(`${baseUrl}/search/serp/region/`, {
      method: "POST",
      headers: {
        Authorization: auth,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      return NextResponse.json(
        { error: `Failed to fetch hotels: ${res.statusText}` },
        { status: res.status }
      );
    }

    const data = await res.json();
    const hotels = data?.data?.hotels || [];

    // --- Step 2: Fetch details for each hotel ---
    const hotelDetails = await Promise.all(
      hotels.map(async (hotel) => {
        const hid = hotel.hid;
        try {
          const detailRes = await fetch(
            `${baseUrl}/hotel/info/?data={"hid":${hid},"language":"en"}`,
            {
              headers: {
                Authorization: auth,
                Accept: "application/json",
              },
            }
          );

          if (detailRes.status === 429) {
            console.warn("⚠️ Rate limited, skipping hotel:", hid);
            return { hid, error: "429 rate limit" };
          }

          const detailData = await detailRes.json();
          return detailData?.data || { hid };
        } catch (err) {
          return { hid, error: "Fetch failed" };
        }
      })
    );

    // ✅ Save new data into cache under unique key
    cache[cacheKey] = { hotels: hotelDetails, timestamp: Date.now() };
    fs.writeFileSync(CACHE_FILE, JSON.stringify(cache, null, 2), "utf-8");
    console.log("💾 Cached data for key:", cacheKey);

    return NextResponse.json({ hotels: hotelDetails });
  } catch (err) {
    console.error("Server Error:", err);
    return NextResponse.json(
      { error: "Failed to fetch hotels" },
      { status: 500 }
    );
  }
}
