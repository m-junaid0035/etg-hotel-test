// app/api/hotel/route.js
import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const CACHE_FILE = path.join(process.cwd(), "hotelsCache.json");

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const hid = searchParams.get("hid");

  if (!hid) {
    return NextResponse.json({ error: "Missing hotel ID (hid)" }, { status: 400 });
  }

  // ✅ Step 1: Try to read cached data first
  let cache = {};
  if (fs.existsSync(CACHE_FILE)) {
    try {
      cache = JSON.parse(fs.readFileSync(CACHE_FILE, "utf-8") || "{}");
      // Your cache likely looks like: { "cacheKey": { hotels: [ ... ] } }
      // So let's search through all cached hotels for this hid
      const allHotels = Object.values(cache).flatMap(entry => entry.hotels || []);
      const found = allHotels.find(h => String(h.hid) === String(hid));

      if (found && !found.error) {
        console.log(`✅ Serving hotel ${hid} from cache`);
        return NextResponse.json({ hotel: found });
      }
    } catch (err) {
      console.warn("⚠️ Could not read cache file:", err);
    }
  }

  // --- Step 2: Fallback to API fetch if not in cache ---
  const baseUrl = process.env.NEXT_PUBLIC_API_URL;
  const user = process.env.NEXT_PUBLIC_API_USER;
  const key = process.env.NEXT_PUBLIC_API_KEY;

  if (!baseUrl || !user || !key) {
    console.error("🔴 ERROR: Missing API credentials or URL in .env.local");
    return NextResponse.json(
      { error: "Server configuration error: Missing API credentials" },
      { status: 500 }
    );
  }

  const auth = Buffer.from(`${user}:${key}`).toString("base64");
  const url = `${baseUrl}/hotel/info/?data={"hid":${hid},"language":"en"}`;

  console.log(`🌍 Fetching from Worldota API: ${url}`);

  try {
    const res = await fetch(url, {
      headers: {
        Accept: "application/json",
        Authorization: `Basic ${auth}`,
      },
    });

    if (!res.ok) {
      const errorBody = await res.text();
      console.error(`🔴 Worldota API Error (Status: ${res.status}):`, errorBody);
      throw new Error(`Failed to fetch from provider. Status: ${res.status}`);
    }

    const data = await res.json();

    if (!data.data) {
      throw new Error("Invalid response: missing 'data' object");
    }

    const hotelData = data.data;

    // ✅ Step 3: Save this specific hotel to the cache for future use
    let updated = false;
    if (fs.existsSync(CACHE_FILE)) {
      const cacheContent = fs.readFileSync(CACHE_FILE, "utf-8") || "{}";
      cache = JSON.parse(cacheContent);
      for (const key in cache) {
        if (cache[key].hotels) {
          const exists = cache[key].hotels.some(h => String(h.hid) === String(hid));
          if (!exists) {
            cache[key].hotels.push(hotelData);
            updated = true;
          }
        }
      }
    }
    if (!updated) {
      // If cache was empty or no hotel arrays found
      cache[`direct_${hid}`] = { hotels: [hotelData], timestamp: Date.now() };
    }
    fs.writeFileSync(CACHE_FILE, JSON.stringify(cache, null, 2), "utf-8");
    console.log(`💾 Cached hotel ${hid} data successfully`);

    // ✅ Return success response
    return NextResponse.json({ hotel: hotelData });
  } catch (err) {
    console.error("🔴 API Fetch Error:", err);
    return NextResponse.json({ error: err.message || "API Error" }, { status: 500 });
  }
}
