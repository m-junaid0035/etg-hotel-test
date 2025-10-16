export default function Loading() {
  return (
    <div className="min-h-screen bg-sky-50 flex flex-col items-center py-12 px-4">
      <div className="max-w-7xl w-full animate-pulse">

        {/* Hotel Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {[...Array(4)].map((_, i) => (
            <div
              key={i}
              className="bg-white rounded-lg shadow-lg overflow-hidden flex flex-col md:flex-row border border-gray-200"
            >
              {/* Image Placeholder */}
              <div className="md:w-5/12 h-64 bg-gray-200"></div>

              {/* Text Placeholder */}
              <div className="p-5 flex flex-col flex-grow space-y-4">
                <div className="h-6 bg-gray-200 rounded w-3/5"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                <div className="h-4 bg-gray-200 rounded w-1/3"></div>
                <div className="flex justify-between mt-auto pt-4">
                  <div className="space-y-2">
                    <div className="h-6 bg-gray-300 rounded w-24"></div>
                    <div className="h-4 bg-gray-200 rounded w-20"></div>
                  </div>
                  <div className="h-10 bg-gray-300 rounded w-28"></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
