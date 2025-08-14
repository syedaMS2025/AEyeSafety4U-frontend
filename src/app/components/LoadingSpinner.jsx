"use client";

export default function LoadingSpinner({
  message = "Loading...",
  size = "large",
}) {
  const sizeClasses = {
    small: "h-6 w-6",
    medium: "h-8 w-8",
    large: "h-12 w-12",
    xlarge: "h-16 w-16",
  };

  const containerClasses = {
    small: "min-h-32",
    medium: "min-h-48",
    large: "min-h-96",
    xlarge: "min-h-screen",
  };

  return (
    <div
      className={`flex items-center justify-center ${containerClasses[size]}`}
    >
      <div className="text-center">
        <div
          className={`animate-spin rounded-full ${sizeClasses[size]} border-b-2 border-green-600 mx-auto`}
        ></div>
        {message && <p className="text-gray-600 mt-4 text-sm">{message}</p>}
      </div>
    </div>
  );
}
