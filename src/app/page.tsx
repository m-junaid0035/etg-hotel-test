"use client";
import { useState } from "react";
import Link from "next/link";
import LoadingSkeleton from "./loading"; // Assuming this is the correct path for the loading skeleton
import { useHotelStore } from "./store/hotelStore"; // ✅ Zustand store import

// ✅ Helper function to format readable dates
const formatDate = (dateString: string) => {
  if (!dateString) return "";
  return new Date(dateString).toLocaleDateString("en-US", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export default function HotelSearchPage() {
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [rooms, setRooms] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // ✅ Zustand global store hooks
  const { hotels, setHotels, clearHotels, setSelectedHotel } = useHotelStore();

  const REGION_ID = 6035025; // Reykjavik region

  // ✅ Handle Hotel Search
  const handleSearch = async () => {
    if (!checkIn || !checkOut) {
      setError("Please select check-in and check-out dates.");
      return;
    }

    setLoading(true);
    setError("");
    clearHotels();

    try {
      const res = await fetch("/api/search-hotels", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          region_id: REGION_ID,
          checkin: checkIn,
          checkout: checkOut,
          guests: [{ adults, children: children ? [children] : [] }],
          rooms,
          currency: "GBP",
          language: "en",
          limit: 10,
        }),
      });

      const data = await res.json();
      if (data.error) throw new Error(data.error);

      const filteredHotels = (data.hotels || []).filter((hotel: any) => {
        const img =
          typeof hotel.images?.[0] === "string"
            ? hotel.images[0]
            : hotel.images?.[0]?.url;
        return img && !img.includes("placeholder");
      });

      // ✅ Save to Zustand store (instead of local state)
      setHotels(filteredHotels);
    } catch (err: any) {
      setError(err.message || "Failed to fetch hotels.");
    } finally {
      setLoading(false);
    }
  };

  // ✅ Helper: number of nights
  const getNightCount = () => {
    if (!checkIn || !checkOut) return 0;
    const startDate = new Date(checkIn);
    const endDate = new Date(checkOut);
    const diffTime = Math.abs(endDate.getTime() - startDate.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  return (
    <div className="min-h-screen bg-sky-50 flex flex-col items-center py-12 px-4">
      <div className="max-w-7xl w-full">
        {/* 🏨 Header Section */}
        <div className="text-center mb-10">
          <h1 className="text-4xl md:text-5xl font-extrabold text-indigo-900">
            🏨 Hotels in Reykjavik
          </h1>
          <p className="text-gray-600 mt-2 text-lg">
            Find the best stays, compare prices, and book your perfect getaway.
          </p>
        </div>

        {/* 🔍 Search Form */}
        <div className="bg-gradient-to-r from-sky-100 to-indigo-100 p-6 rounded-2xl shadow-md mb-10 border border-sky-200">
          <div className="grid grid-cols-1 lg:grid-cols-10 gap-4 items-end">
            <div className="lg:col-span-3">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Destination or Hotel
              </label>
              <input
                type="text"
                value="Reykjavík"
                readOnly
                className="p-3 w-full border border-gray-300 rounded-md bg-gray-100 text-gray-700 font-semibold cursor-not-allowed focus:outline-none"
              />
            </div>

            <div className="lg:col-span-3">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Check-in — Check-out
              </label>
              <div className="flex gap-2">
                <input
                  type="date"
                  value={checkIn}
                  onChange={(e) => setCheckIn(e.target.value)}
                  className="p-3 w-full border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-400"
                />
                <input
                  type="date"
                  value={checkOut}
                  onChange={(e) => setCheckOut(e.target.value)}
                  className="p-3 w-full border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-400"
                />
              </div>
            </div>

            <div className="lg:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Rooms and Guests
              </label>
              <div className="flex gap-2">
                <input
                  type="number"
                  min={1}
                  value={adults}
                  onChange={(e) => setAdults(Number(e.target.value))}
                  title="Adults"
                  className="p-3 w-full border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-400"
                />
                <input
                  type="number"
                  min={0}
                  value={children}
                  onChange={(e) => setChildren(Number(e.target.value))}
                  title="Children"
                  className="p-3 w-full border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-400"
                />
                <input
                  type="number"
                  min={1}
                  value={rooms}
                  onChange={(e) => setRooms(Number(e.target.value))}
                  title="Rooms"
                  className="p-3 w-full border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-400"
                />
              </div>
            </div>

            <div className="lg:col-span-2">
              <button
                onClick={handleSearch}
                className="w-full bg-indigo-800 text-white p-3 rounded-md hover:bg-indigo-900 font-semibold text-lg shadow-md transition-transform transform hover:scale-105"
              >
                Search
              </button>
            </div>
          </div>

          <button
            onClick={() => {
              setCheckIn("");
              setCheckOut("");
              setAdults(2);
              setChildren(0);
              setRooms(1);
              clearHotels();
              setError("");
            }}
            className="text-sm text-gray-600 hover:underline mt-3 ml-1"
          >
            Clear search
          </button>
        </div>

        {loading && <LoadingSkeleton />}
        {error && <p className="text-red-600 text-center">{error}</p>}

        {/* 🏨 Hotels Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {hotels.map((hotel) => {
            const mainImage =
              typeof hotel.images?.[0] === "string"
                ? hotel.images[0].replace("{size}", "x500")
                : hotel.images?.[0]?.url
                ? hotel.images[0].url.replace("{size}", "x500")
                : null;

            if (!mainImage) return null;

            const firstRate = hotel.rates?.[0];
            const totalPrice =
              firstRate?.payment_options?.payment_types?.[0]?.show_amount;
            const pricePerPerson = totalPrice
              ? (totalPrice / adults).toFixed(0)
              : 0;
            const nightCount = getNightCount();

            const handleContinue = () => {
              setSelectedHotel(hotel); // ✅ Save in Zustand
            };

            return (
              <div
                key={hotel.hid || hotel.id}
                className="bg-white rounded-lg shadow-lg overflow-hidden flex flex-col md:flex-row hover:shadow-2xl transition-shadow duration-300 border border-gray-200"
              >
                <div className="md:w-5/12 flex-shrink-0">
                  <img
                    src={mainImage}
                    alt={hotel.name || "Hotel"}
                    className="w-full h-64 md:h-full object-cover"
                  />
                </div>

                <div className="p-5 flex flex-col flex-grow">
                  <h2 className="text-2xl font-bold text-gray-900">
                    {hotel.name}
                  </h2>

                  <div className="flex items-center gap-4 my-2">
                    <div className="flex items-center">
                      {[...Array(5)].map((_, i) => (
                        <svg
                          key={i}
                          className={`w-5 h-5 ${
                            i < Math.floor(hotel.star_rating)
                              ? "text-blue-500"
                              : "text-gray-300"
                          }`}
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                      ))}
                    </div>
                    <div className="flex items-center gap-1 text-sm">
                      <span className="font-bold text-green-600">●●●●</span>○
                      <span className="text-gray-600">(3304 reviews)</span>
                    </div>
                  </div>

                  <p className="text-sm text-gray-500 mb-4">
                    {hotel.address}
                  </p>

                  <div className="space-y-3 text-gray-700">
                    <div className="flex items-center gap-3">
                      <span>{`${formatDate(checkIn)} - ${nightCount} nights`}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span>{firstRate?.name || "Double or twin standard"}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span>{firstRate?.meal || "Room Only"}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span>{adults} adults</span>
                    </div>
                  </div>

                  <div className="mt-auto pt-4 flex justify-between items-end">
                    <div>
                      {totalPrice > 0 && (
                        <>
                          <p className="text-3xl font-bold text-gray-900">
                            £{pricePerPerson}pp
                          </p>
                          <p className="text-sm text-gray-600">
                            £{totalPrice} total price
                          </p>
                        </>
                      )}
                    </div>

                    <Link href={`/hotel/${hotel.hid || hotel.id}`}>
                      <button
                        onClick={handleContinue}
                        className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg transition-colors duration-300 shadow-md hover:shadow-lg"
                      >
                        Continue
                      </button>
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {!loading && hotels.length === 0 && !error && (
          <p className="text-gray-500 text-center mt-8 text-lg">
            No hotels found with images. Try different dates.
          </p>
        )}
      </div>
    </div>
  );
}
