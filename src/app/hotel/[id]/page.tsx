"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";

const AmenityIcon = ({ name }: { name: string }) => {
  const lowerName = name.toLowerCase();
  let iconPath = "M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z";

  if (lowerName.includes("wi-fi") || lowerName.includes("internet")) {
    iconPath =
      "M8.28 9.005a5 5 0 017.44 0M6.16 6.885a9 9 0 0111.68 0M4.04 4.765a13 13 0 0115.92 0";
  } else if (lowerName.includes("parking")) {
    iconPath =
      "M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.21.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99zM6.5 16c-.83 0-1.5-.67-1.5-1.5S5.67 13 6.5 13s1.5.67 1.5 1.5S7.33 16 6.5 16zm11 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zM5 11l1.5-4.5h11L19 11H5z";
  } else if (lowerName.includes("restaurant") || lowerName.includes("bar")) {
    iconPath =
      "M11 9H9V2H7v7H5V2H3v7c0 2.12 1.66 3.84 3.75 3.97V22h2.5v-9.03C11.34 12.84 13 11.12 13 9V2h-2v7zm5-3v8h2.5v8H21V2c-2.76 0-5 2.24-5 4z";
  }

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className="h-6 w-6 text-indigo-600 flex-shrink-0"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={1.5}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d={iconPath} />
    </svg>
  );
};

export default function HotelDetailPage() {
  const { id } = useParams();
  const [hotel, setHotel] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) {
      setError("Hotel ID is missing.");
      setLoading(false);
      return;
    }

    const fetchHotel = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await fetch(`/api/hotel?hid=${id}`);
        const data = await res.json();
        if (data.error) throw new Error(data.error);

        if (data.hotel && data.hotel.name) setHotel(data.hotel);
        else if (data && data.name) setHotel(data);
        else throw new Error("Could not find details for this hotel.");
      } catch (err: any) {
        setError(err.message || "Failed to fetch hotel details.");
      } finally {
        setLoading(false);
      }
    };

    fetchHotel();
  }, [id]);

  // ✅ Beautiful Skeleton Loader
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center py-12 px-4 animate-pulse">
        <div className="max-w-6xl w-full">
          {/* Header */}
          <div className="mb-8">
            <div className="h-10 bg-gray-300 rounded w-1/2 mb-4"></div>
            <div className="h-5 bg-gray-200 rounded w-1/3"></div>
          </div>

          {/* Image Gallery Skeleton */}
          <div className="grid grid-cols-2 md:grid-cols-4 grid-rows-2 gap-2 h-96 mb-10">
            {[...Array(5)].map((_, i) => (
              <div
                key={i}
                className={`${
                  i === 0 ? "col-span-2 row-span-2" : "hidden md:block"
                } bg-gray-200 rounded-lg`}
              ></div>
            ))}
          </div>

          {/* About Section Skeleton */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
            <div className="lg:col-span-2 space-y-4">
              <div className="h-8 bg-gray-300 rounded w-1/3"></div>
              <div className="space-y-3 mt-4">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="h-4 bg-gray-200 rounded w-full"></div>
                ))}
              </div>

              <div className="mt-8">
                <div className="h-8 bg-gray-300 rounded w-1/4 mb-4"></div>
                <div className="grid grid-cols-2 gap-4">
                  {[...Array(6)].map((_, i) => (
                    <div key={i} className="h-5 bg-gray-200 rounded w-3/4"></div>
                  ))}
                </div>
              </div>
            </div>

            {/* Booking Card Skeleton */}
            <div className="bg-white border rounded-lg p-6 shadow space-y-4">
              <div className="h-6 bg-gray-300 rounded w-1/2"></div>
              {[...Array(3)].map((_, i) => (
                <div key={i} className="border rounded-lg p-4 space-y-2">
                  <div className="h-5 bg-gray-200 rounded w-1/3"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/4"></div>
                </div>
              ))}
              <div className="h-10 bg-indigo-300 rounded-lg"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ✅ Error State
  if (error) {
    return (
      <div className="flex justify-center items-center h-screen">
        <p className="text-red-600 font-semibold text-lg">{error}</p>
      </div>
    );
  }

  // ✅ No Hotel Found
  if (!hotel) {
    return (
      <div className="flex justify-center items-center h-screen">
        <p className="text-gray-500 text-lg">No hotel details found.</p>
      </div>
    );
  }

  // ✅ Actual Page
  const images = (hotel.images || [])
    .map((img: any) =>
      typeof img === "string"
        ? img.replace("{size}", "1024x768")
        : img.url?.replace("{size}", "1024x768")
    )
    .filter(Boolean);

  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-7xl mx-auto">
          {/* 🏨 Header: Name, Address, Rating */}
          <div>
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900">{hotel.name}</h1>
            <p className="text-gray-600 mt-2 text-lg">{hotel.address}</p>
            <div className="flex items-center mt-2">
              <div className="flex items-center">
                {[...Array(5)].map((_, i) => (
                  <svg key={i} className={`w-5 h-5 ${i < Math.floor(hotel.star_rating) ? "text-yellow-400" : "text-gray-300"}`} fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                ))}
              </div>
              <span className="ml-2 text-gray-700 font-medium">{hotel.star_rating} Stars</span>
            </div>
          </div>

          {/* 🖼️ Image Gallery */}
          <div className="mt-8 grid grid-cols-2 md:grid-cols-4 grid-rows-2 gap-2 h-96">
            {images.slice(0, 5).map((img: string, i: number) => (
              <div key={i} className={`${i === 0 ? 'col-span-2 row-span-2' : 'hidden md:block'} rounded-lg overflow-hidden`}>
                <img src={img} alt={`${hotel.name} view ${i + 1}`} className="w-full h-full object-cover hover:scale-105 transition-transform duration-300" />
              </div>
            ))}
            {images.length === 0 && <div className="col-span-full row-span-full bg-gray-200 rounded-lg flex items-center justify-center"><p>No images available</p></div>}
          </div>
          
          {/* 📝 Main Content */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 mt-12">
            {/* Left Column: Details & Amenities */}
            <div className="lg:col-span-2">
              <h2 className="text-3xl font-bold text-gray-800 border-b pb-4">About this hotel</h2>
              <p className="text-gray-700 leading-relaxed mt-6 whitespace-pre-line">{hotel.description}</p>

              {hotel.amenities_data?.length > 0 && (
                <>
                  <h3 className="text-2xl font-bold text-gray-800 mt-10 border-b pb-4">Amenities</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mt-6">
                    {hotel.amenities_data.map((amenity: string, idx: number) => (
                      <div key={idx} className="flex items-center gap-4">
                        <AmenityIcon name={amenity} />
                        <span className="text-gray-700">{amenity}</span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Right Column: Booking Card */}
            <div className="lg:col-span-1">
              <div className="sticky top-10 bg-white p-6 rounded-xl shadow-lg border">
                <h3 className="text-2xl font-bold text-gray-800 mb-4">Available Rooms</h3>
                {hotel.rates?.length > 0 ? (
                  <div className="space-y-4">
                    {hotel.rates.map((rate: any, i: number) => (
                      <div key={i} className="border border-gray-200 rounded-lg p-4 transition-shadow hover:shadow-md">
                        <p className="font-bold text-lg text-indigo-700">
                          £{rate.payment_options.payment_types[0].show_amount}
                          <span className="text-sm font-normal text-gray-600"> / {rate.daily_prices.length} nights</span>
                        </p>
                        <p className="text-gray-800 font-semibold mt-1">{rate.room_data?.name || 'Standard Room'}</p>
                        <p className="text-sm text-gray-500">{rate.meal || "Room only"}</p>
                      </div>
                    ))}
                    <button className="w-full bg-indigo-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-indigo-700 transition-colors mt-4 shadow hover:shadow-lg">
                      Book Now
                    </button>
                  </div>
                ) : (
                  <p className="text-gray-600">No rates currently available.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
