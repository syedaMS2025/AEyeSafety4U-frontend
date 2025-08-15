"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { isAuthenticated, authAPI } from "../services/api";
import { useState, useEffect } from "react";

export default function NavBar() {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [auth, setAuth] = useState(false); // Initialize as false to match server
  const [isClient, setIsClient] = useState(false); // Track if we're on client
  const [isLoading, setIsLoading] = useState(true); // Add loading state

  // Check authentication status on client side only
  useEffect(() => {
    const initializeAuth = async () => {
      setIsClient(true);
      setIsLoading(true);

      // Small delay to prevent flicker
      await new Promise((resolve) => setTimeout(resolve, 100));

      setAuth(isAuthenticated());
      setIsLoading(false);
    };

    initializeAuth();

    // Listen for storage changes (when user logs in/out in another tab)
    const handleStorageChange = () => {
      setAuth(isAuthenticated());
    };

    window.addEventListener("storage", handleStorageChange);

    // Also listen for custom auth events
    const handleAuthChange = () => {
      setAuth(isAuthenticated());
    };

    window.addEventListener("authChange", handleAuthChange);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("authChange", handleAuthChange);
    };
  }, [pathname]); // Re-run when pathname changes (after navigation)

  const isActive = (href) =>
    pathname === href
      ? "text-green-600 bg-green-50"
      : "text-gray-500 hover:text-gray-700";

  const handleLogout = () => {
    authAPI.logout();
    setAuth(false); // Update local state immediately
    // Force a hard refresh to clear all state
    window.location.href = "/";
  };

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link href="/" className="text-2xl font-bold text-green-600">
              AEye4Safety
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            <Link
              href="/"
              className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${isActive(
                "/"
              )}`}
            >
              Scan Product
            </Link>
            <Link
              href="/profile"
              className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${isActive(
                "/profile"
              )}`}
            >
              Profile
            </Link>
            {/* Only render auth-dependent content after client hydration and loading */}
            {isClient && !isLoading && (
              <>
                {auth ? (
                  <button
                    onClick={handleLogout}
                    className="px-3 py-2 rounded-md text-sm font-medium text-gray-500 hover:text-gray-700 transition-colors"
                  >
                    Logout
                  </button>
                ) : (
                  <>
                    <Link
                      href="/login"
                      className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${isActive(
                        "/login"
                      )}`}
                    >
                      Login
                    </Link>
                    <Link
                      href="/register"
                      className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${isActive(
                        "/register"
                      )}`}
                    >
                      Register
                    </Link>
                  </>
                )}
              </>
            )}
            {/* Show loading placeholder when initializing */}
            {isLoading && (
              <div className="flex items-center space-x-4">
                <div className="animate-pulse bg-gray-200 h-8 w-16 rounded-md"></div>
                <div className="animate-pulse bg-gray-200 h-8 w-16 rounded-md"></div>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-green-500 transition-colors"
              aria-expanded={mobileOpen}
            >
              <span className="sr-only">Open main menu</span>
              <svg
                className={`${mobileOpen ? "hidden" : "block"} h-6 w-6`}
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
              <svg
                className={`${mobileOpen ? "block" : "hidden"} h-6 w-6`}
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu dropdown */}
      <div
        className={`md:hidden transition-all duration-300 ease-in-out ${
          mobileOpen
            ? "max-h-96 opacity-100"
            : "max-h-0 opacity-0 overflow-hidden"
        }`}
      >
        <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3 bg-white border-t border-gray-200 shadow-lg">
          <Link
            href="/"
            onClick={() => setMobileOpen(false)}
            className={`block w-full text-left px-3 py-2 rounded-md text-base font-medium transition-colors ${isActive(
              "/"
            )}`}
          >
            Scan Product
          </Link>
          <Link
            href="/profile"
            onClick={() => setMobileOpen(false)}
            className={`block w-full text-left px-3 py-2 rounded-md text-base font-medium transition-colors ${isActive(
              "/profile"
            )}`}
          >
            Profile
          </Link>
          {/* Only render auth-dependent content after client hydration and loading */}
          {isClient && !isLoading && (
            <>
              {auth ? (
                <button
                  onClick={() => {
                    handleLogout();
                    setMobileOpen(false);
                  }}
                  className="block w-full text-left px-3 py-2 rounded-md text-base font-medium text-gray-500 hover:text-gray-700 hover:bg-gray-50"
                >
                  Logout
                </button>
              ) : (
                <>
                  <Link
                    href="/login"
                    onClick={() => setMobileOpen(false)}
                    className={`block w-full text-left px-3 py-2 rounded-md text-base font-medium transition-colors ${isActive(
                      "/login"
                    )}`}
                  >
                    Login
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setMobileOpen(false)}
                    className={`block w-full text-left px-3 py-2 rounded-md text-base font-medium transition-colors ${isActive(
                      "/register"
                    )}`}
                  >
                    Register
                  </Link>
                </>
              )}
            </>
          )}
          {/* Show loading placeholder when initializing */}
          {isLoading && (
            <div className="px-3 py-2">
              <div className="animate-pulse bg-gray-200 h-8 w-20 rounded-md"></div>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
