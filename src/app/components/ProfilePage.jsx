"use client";

import { useState, useEffect } from "react";
import { profileAPI } from "../services/api";
import LoadingSpinner from "./LoadingSpinner";

export default function ProfilePage({
  user,
  onLogout,
  onNavigateToLogin,
  onNavigateToRegister,
}) {
  const [age, setAge] = useState("");
  const [dietaryRestrictions, setDietaryRestrictions] = useState("");
  const [allergies, setAllergies] = useState("");
  const [preExistingConditions, setPreExistingConditions] = useState("");
  const [loading, setLoading] = useState(user ? true : false);
  const [saving, setSaving] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [hasProfile, setHasProfile] = useState(false);

  useEffect(() => {
    console.log("ProfilePage user object:", user);

    // Reset state when user changes, but preserve success/error messages briefly
    setAge("");
    setDietaryRestrictions("");
    setAllergies("");
    setPreExistingConditions("");
    setError("");
    // Don't clear success message here - let it show for user feedback
    setIsEditing(false);
    setHasProfile(false);
    setShowDeleteConfirm(false);

    if (user && user.id) {
      console.log("User properties:", {
        username: user.username,
        email: user.email,
        id: user.id,
      });
      setLoading(true);
      loadProfile();
    } else {
      setLoading(false);
    }
  }, [user?.id]); // Depend on user ID to ensure it triggers on actual user changes

  const loadProfile = async () => {
    try {
      setError(""); // Clear any previous errors
      console.log("Loading profile data...");

      // Try to load profile data from the backend
      const profile = await profileAPI.getProfile();
      console.log(
        "Raw profile response from backend:",
        JSON.stringify(profile, null, 2)
      );

      // Log each field specifically - mapping backend fields to frontend fields
      console.log("Profile fields:", {
        age: profile.age,
        type_of_age: typeof profile.age,
        // Backend sends 'medical_conditions', we map to 'pre_existing_conditions'
        medical_conditions: profile.medical_conditions,
        type_of_medical: typeof profile.medical_conditions,
        // Backend sends arrays, we need to convert to strings
        allergies: profile.allergies,
        type_of_allergies: typeof profile.allergies,
        dietary_restrictions: profile.dietary_restrictions,
        type_of_dietary: typeof profile.dietary_restrictions,
      });

      // Map backend fields to frontend fields and convert arrays to strings
      const allergiesString = Array.isArray(profile.allergies)
        ? profile.allergies.join(", ")
        : profile.allergies || "";

      const dietaryString = Array.isArray(profile.dietary_restrictions)
        ? profile.dietary_restrictions.join(", ")
        : profile.dietary_restrictions || "";

      const medicalString = Array.isArray(profile.medical_conditions)
        ? profile.medical_conditions.join(", ")
        : profile.medical_conditions || "";

      // Check for profile-specific fields using the correct backend field names
      const hasData = !!(
        profile.age ||
        profile.medical_conditions?.length ||
        profile.allergies?.length ||
        profile.dietary_restrictions?.length
      );
      console.log("Profile has data:", hasData);

      setHasProfile(hasData);
      setAge(profile.age ? String(profile.age) : "");
      setDietaryRestrictions(dietaryString);
      setAllergies(allergiesString);
      setPreExistingConditions(medicalString); // Map medical_conditions to pre_existing_conditions

      // If no profile data exists, start in edit mode
      if (!hasData) {
        console.log("No profile data found, starting in edit mode");
        setIsEditing(true);
      } else {
        console.log("Profile data found, showing read-only view");
        setIsEditing(false);
      }
    } catch (error) {
      console.error("Failed to load profile:", error);

      // Handle token expiration or authentication errors
      if (
        error.message.includes("401") ||
        error.message.includes("authentication") ||
        error.message.includes("token")
      ) {
        setError("Session expired. Please log in again.");
        // Clear invalid tokens
        if (typeof window !== "undefined") {
          localStorage.removeItem("access_token");
        }
      } else {
        setError("Failed to load profile data: " + error.message);
      }
      setIsEditing(true); // Show edit form if loading fails
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    // Convert strings to arrays and map frontend fields to backend fields
    const profileData = {
      age: age ? Number.parseInt(age) : null,
      // Backend expects 'dietary_restrictions' as array
      dietary_restrictions: dietaryRestrictions
        ? dietaryRestrictions
            .split(",")
            .map((item) => item.trim())
            .filter((item) => item)
        : [],
      // Backend expects 'allergies' as array
      allergies: allergies
        ? allergies
            .split(",")
            .map((item) => item.trim())
            .filter((item) => item)
        : [],
      // Backend expects 'medical_conditions' not 'pre_existing_conditions'
      medical_conditions: preExistingConditions
        ? preExistingConditions
            .split(",")
            .map((item) => item.trim())
            .filter((item) => item)
        : [],
    };

    console.log("=== SAVING PROFILE ===");
    console.log(
      "Profile data being sent:",
      JSON.stringify(profileData, null, 2)
    );

    try {
      const result = await profileAPI.updateProfile(profileData);
      console.log("=== SAVE SUCCESSFUL ===");
      console.log("Profile update result:", JSON.stringify(result, null, 2));

      // Update local state immediately instead of reloading from server
      setHasProfile(true);
      setIsEditing(false); // Exit edit mode after successful save
      setSuccess("Profile updated successfully!");

      // Clear success message after 3 seconds
      setTimeout(() => {
        setSuccess("");
      }, 3000);
    } catch (error) {
      console.error("=== SAVE FAILED ===");
      console.error("Profile update error:", error);
      setError(error.message || "Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (showDeleteConfirm) {
      try {
        await profileAPI.deleteProfile();
        onLogout();
      } catch (error) {
        setError(error.message || "Failed to delete account");
      }
    } else {
      setShowDeleteConfirm(true);
    }
  };

  // Show login prompt for non-authenticated users
  if (!user) {
    return (
      <div className="flex flex-1 justify-center py-3 sm:py-5 px-4 sm:px-6 lg:px-40">
        <div className="layout-content-container flex flex-col max-w-[960px] flex-1">
          <div className="flex flex-wrap justify-between gap-3 p-2 sm:p-4">
            <p className="text-[#101418] tracking-light text-xl sm:text-2xl lg:text-[32px] font-bold leading-tight min-w-72">
              Your Health Profile
            </p>
          </div>

          {/* Benefits Section */}
          <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-4 sm:p-6 lg:p-8 mx-2 sm:mx-4 mb-4 sm:mb-6">
            <div className="text-center mb-4 sm:mb-6">
              <div className="w-12 h-12 sm:w-16 sm:h-16 bg-green-600 rounded-full flex items-center justify-center mx-auto mb-3 sm:mb-4">
                <svg
                  className="w-6 h-6 sm:w-8 sm:h-8 text-white"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                  />
                </svg>
              </div>
              <h2 className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-900 mb-2">
                Create Your Personal Health Profile
              </h2>
              <p className="text-sm sm:text-base text-gray-600 px-2">
                Sign up to unlock personalized food analysis and safety
                recommendations
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mb-6 sm:mb-8">
              <div className="bg-white rounded-lg p-4 sm:p-6 shadow-sm">
                <div className="flex items-center mb-3">
                  <div className="w-8 h-8 sm:w-10 sm:h-10 bg-green-100 rounded-lg flex items-center justify-center mr-3">
                    <svg
                      className="w-4 h-4 sm:w-6 sm:h-6 text-green-600"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                  </div>
                  <h3 className="text-base sm:text-lg font-semibold text-gray-900">
                    Allergy Tracking
                  </h3>
                </div>
                <p className="text-sm sm:text-base text-gray-600">
                  Add your known allergies and get instant alerts when scanning
                  products that contain allergens.
                </p>
              </div>

              <div className="bg-white rounded-lg p-4 sm:p-6 shadow-sm">
                <div className="flex items-center mb-3">
                  <div className="w-8 h-8 sm:w-10 sm:h-10 bg-green-100 rounded-lg flex items-center justify-center mr-3">
                    <svg
                      className="w-4 h-4 sm:w-6 sm:h-6 text-green-600"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                      />
                    </svg>
                  </div>
                  <h3 className="text-base sm:text-lg font-semibold text-gray-900">
                    Health Conditions
                  </h3>
                </div>
                <p className="text-sm sm:text-base text-gray-600">
                  Track medical conditions like diabetes or hypertension for
                  personalized health warnings.
                </p>
              </div>

              <div className="bg-white rounded-lg p-4 sm:p-6 shadow-sm md:col-start-1 md:col-end-3 md:justify-self-center md:max-w-sm lg:col-start-auto lg:col-end-auto lg:max-w-none lg:justify-self-auto">
                <div className="flex items-center mb-3">
                  <div className="w-8 h-8 sm:w-10 sm:h-10 bg-green-100 rounded-lg flex items-center justify-center mr-3">
                    <svg
                      className="w-4 h-4 sm:w-6 sm:h-6 text-green-600"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                  </div>
                  <h3 className="text-base sm:text-lg font-semibold text-gray-900">
                    Dietary Preferences
                  </h3>
                </div>
                <p className="text-sm sm:text-base text-gray-600">
                  Set your dietary restrictions (vegan, gluten-free, etc.) for
                  customized food recommendations.
                </p>
              </div>
            </div>

            <div className="text-center">
              <p className="text-gray-700 mb-4 text-base sm:text-lg">
                Ready to get personalized food insights?
              </p>
              <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center">
                <button
                  onClick={() => onNavigateToRegister && onNavigateToRegister()}
                  className="flex min-w-[120px] cursor-pointer items-center justify-center overflow-hidden rounded-xl h-10 sm:h-12 px-4 sm:px-6 bg-green-600 text-white text-sm sm:text-base font-bold leading-normal tracking-[0.015em] hover:bg-green-700 transition-colors"
                >
                  Create Account
                </button>
                <button
                  onClick={() => onNavigateToLogin && onNavigateToLogin()}
                  className="flex min-w-[120px] cursor-pointer items-center justify-center overflow-hidden rounded-xl h-12 px-6 border border-green-600 text-green-600 text-base font-bold leading-normal tracking-[0.015em] hover:bg-green-50 transition-colors"
                >
                  Sign In
                </button>
              </div>
            </div>
          </div>

          {/* Preview Section */}
          <div className="mx-4">
            <h3 className="text-[#101418] text-lg font-bold leading-tight tracking-[-0.015em] px-4 pb-2 pt-4">
              Preview: What You'll Track
            </h3>

            <div className="bg-white rounded-xl border border-gray-200 p-6 mb-4">
              <h4 className="text-base font-medium text-gray-700 mb-3">
                Allergies
              </h4>
              <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
                <p className="text-gray-500 italic">
                  e.g., Nuts, Lactose, Gluten, Shellfish
                </p>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-gray-200 p-6 mb-4">
              <h4 className="text-base font-medium text-gray-700 mb-3">
                Medical Conditions
              </h4>
              <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
                <p className="text-gray-500 italic">
                  e.g., Diabetes, Hypertension, Heart Disease
                </p>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h4 className="text-base font-medium text-gray-700 mb-3">
                Dietary Preferences
              </h4>
              <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
                <p className="text-gray-500 italic">
                  e.g., Vegetarian, Vegan, Keto, Gluten-Free
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex flex-1 justify-center py-5 px-4 sm:px-6 lg:px-40">
        <div className="flex flex-col max-w-[960px] flex-1">
          <LoadingSpinner message="Loading profile..." size="medium" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-1 justify-center py-5 px-4 sm:px-6 lg:px-40">
      <div className="layout-content-container flex flex-col max-w-[960px] flex-1">
        <div className="flex flex-wrap justify-between gap-3 p-4">
          <p className="text-[#101418] tracking-light text-[32px] font-bold leading-tight min-w-72">
            Your Health Profile
          </p>
        </div>

        {error && (
          <div className="mx-4 mb-4 bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-sm text-red-800">{error}</p>
          </div>
        )}

        {success && (
          <div className="mx-4 mb-4 bg-green-50 border border-green-200 rounded-lg p-4">
            <p className="text-sm text-green-800">{success}</p>
          </div>
        )}

        {!isEditing && hasProfile ? (
          /* Read-only Profile Display */
          <div className="space-y-6">
            {/* Profile Header */}
            <div className="flex justify-between items-center px-4">
              <h2 className="text-2xl font-bold text-gray-900">
                Profile Information
              </h2>
              <button
                onClick={() => setIsEditing(true)}
                className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <svg
                  className="w-4 h-4 mr-2"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                  />
                </svg>
                Edit Profile
              </button>
            </div>

            {/* Basic Info Display */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 mx-4 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Basic Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Age
                  </label>
                  <div className="bg-gray-50 rounded-lg p-3 border">
                    <span className="text-gray-900">
                      {age || "Not specified"}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Allergies Display */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 mx-4 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <svg
                  className="w-5 h-5 mr-2 text-red-500"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z"
                  />
                </svg>
                Known Allergies
              </h3>
              <div className="bg-gray-50 rounded-lg p-4 border">
                {allergies ? (
                  <div className="whitespace-pre-wrap text-gray-900">
                    {allergies}
                  </div>
                ) : (
                  <span className="text-gray-500 italic">
                    No allergies specified
                  </span>
                )}
              </div>
            </div>

            {/* Medical Conditions Display */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 mx-4 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <svg
                  className="w-5 h-5 mr-2 text-orange-500"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                  />
                </svg>
                Pre-existing Conditions
              </h3>
              <div className="bg-gray-50 rounded-lg p-4 border">
                {preExistingConditions ? (
                  <div className="whitespace-pre-wrap text-gray-900">
                    {preExistingConditions}
                  </div>
                ) : (
                  <span className="text-gray-500 italic">
                    No conditions specified
                  </span>
                )}
              </div>
            </div>

            {/* Dietary Preferences Display */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 mx-4 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <svg
                  className="w-5 h-5 mr-2 text-green-500"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                Dietary Preferences
              </h3>
              <div className="bg-gray-50 rounded-lg p-4 border">
                {dietaryRestrictions ? (
                  <div className="whitespace-pre-wrap text-gray-900">
                    {dietaryRestrictions}
                  </div>
                ) : (
                  <span className="text-gray-500 italic">
                    No dietary restrictions specified
                  </span>
                )}
              </div>
            </div>

            {/* Delete Account Button */}
            <div className="flex justify-center px-4 py-6">
              <button
                type="button"
                onClick={handleDeleteAccount}
                disabled={saving}
                className={`flex min-w-[120px] cursor-pointer items-center justify-center overflow-hidden rounded-xl h-10 px-4 border transition-colors disabled:opacity-50 ${
                  showDeleteConfirm
                    ? "bg-red-600 text-white hover:bg-red-700 border-red-600"
                    : "border-red-300 text-red-600 hover:bg-red-50"
                }`}
              >
                <span className="truncate text-sm font-bold leading-normal tracking-[0.015em]">
                  {showDeleteConfirm
                    ? "Confirm Delete Account"
                    : "Delete Account"}
                </span>
              </button>
            </div>

            {showDeleteConfirm && (
              <div className="mx-4 mb-4 bg-red-50 border border-red-200 rounded-lg p-4">
                <p className="text-sm text-red-800 mb-2">
                  Are you sure you want to delete your account? This action
                  cannot be undone.
                </p>
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  className="text-sm text-red-600 hover:text-red-800 underline"
                  disabled={saving}
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        ) : (
          /* Edit Form */
          <form onSubmit={handleUpdateProfile}>
            <div className="flex justify-between items-center px-4 mb-6">
              <h2 className="text-2xl font-bold text-gray-900">
                {hasProfile ? "Edit Profile" : "Create Your Profile"}
              </h2>
              {hasProfile && (
                <button
                  type="button"
                  onClick={() => {
                    setIsEditing(false);
                    setError(""); // Clear errors when canceling
                    // Keep success message visible if it exists
                  }}
                  className="flex items-center px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                >
                  Cancel
                </button>
              )}
            </div>
            {/* Basic Info Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 px-4 py-3">
              <div>
                <label className="flex flex-col min-w-40 flex-1">
                  <p className="text-[#101418] text-base font-medium leading-normal pb-2">
                    Age
                  </p>
                  <input
                    type="number"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    placeholder="Enter your age"
                    disabled={saving}
                    className="form-input flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-xl text-[#101418] focus:outline-0 focus:ring-0 border border-[#d4dbe2] bg-gray-50 focus:border-green-300 placeholder:text-[#5c738a] p-[15px] text-base font-normal leading-normal hover:border-green-300 transition-colors"
                  />
                </label>
              </div>
            </div>

            {/* Allergies Section */}
            <h3 className="text-[#101418] text-lg font-bold leading-tight tracking-[-0.015em] px-4 pb-2 pt-4">
              Allergies
            </h3>
            <div className="flex max-w-[480px] flex-wrap items-end gap-4 px-4 py-3">
              <label className="flex flex-col min-w-40 flex-1">
                <p className="text-[#101418] text-base font-medium leading-normal pb-2">
                  Known Allergies
                </p>
                <textarea
                  value={allergies}
                  onChange={(e) => setAllergies(e.target.value)}
                  placeholder="e.g., Nuts, Lactose, Gluten, Shellfish"
                  disabled={saving}
                  className="form-input flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-xl text-[#101418] focus:outline-0 focus:ring-0 border border-[#d4dbe2] bg-gray-50 focus:border-green-300 min-h-36 placeholder:text-[#5c738a] p-[15px] text-base font-normal leading-normal hover:border-green-300 transition-colors"
                />
              </label>
            </div>

            {/* Medical Conditions Section */}
            <h3 className="text-[#101418] text-lg font-bold leading-tight tracking-[-0.015em] px-4 pb-2 pt-4">
              Medical Conditions
            </h3>
            <div className="flex max-w-[480px] flex-wrap items-end gap-4 px-4 py-3">
              <label className="flex flex-col min-w-40 flex-1">
                <p className="text-[#101418] text-base font-medium leading-normal pb-2">
                  Pre-existing Conditions
                </p>
                <textarea
                  value={preExistingConditions}
                  onChange={(e) => setPreExistingConditions(e.target.value)}
                  placeholder="e.g., Diabetes, Hypertension, Heart Disease"
                  disabled={saving}
                  className="form-input flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-xl text-[#101418] focus:outline-0 focus:ring-0 border border-[#d4dbe2] bg-gray-50 focus:border-green-300 min-h-36 placeholder:text-[#5c738a] p-[15px] text-base font-normal leading-normal hover:border-green-300 transition-colors"
                />
              </label>
            </div>

            {/* Dietary Preferences Section */}
            <h3 className="text-[#101418] text-lg font-bold leading-tight tracking-[-0.015em] px-4 pb-2 pt-4">
              Dietary Preferences
            </h3>
            <div className="flex max-w-[480px] flex-wrap items-end gap-4 px-4 py-3">
              <label className="flex flex-col min-w-40 flex-1">
                <p className="text-[#101418] text-base font-medium leading-normal pb-2">
                  Dietary Restrictions
                </p>
                <textarea
                  value={dietaryRestrictions}
                  onChange={(e) => setDietaryRestrictions(e.target.value)}
                  placeholder="e.g., Vegetarian, Vegan, Keto, Gluten-Free"
                  disabled={saving}
                  className="form-input flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-xl text-[#101418] focus:outline-0 focus:ring-0 border border-[#d4dbe2] bg-gray-50 focus:border-green-300 min-h-36 placeholder:text-[#5c738a] p-[15px] text-base font-normal leading-normal hover:border-green-300 transition-colors"
                />
              </label>
            </div>

            {/* Action Buttons */}
            <div className="flex px-4 py-3 justify-between items-center">
              <button
                type="button"
                onClick={handleDeleteAccount}
                disabled={saving}
                className={`flex min-w-[84px] max-w-[200px] cursor-pointer items-center justify-center overflow-hidden rounded-xl h-10 px-4 border transition-colors disabled:opacity-50 ${
                  showDeleteConfirm
                    ? "bg-red-600 text-white hover:bg-red-700 border-red-600"
                    : "border-red-300 text-red-600 hover:bg-red-50"
                }`}
              >
                <span className="truncate text-sm font-bold leading-normal tracking-[0.015em]">
                  {showDeleteConfirm
                    ? "Confirm Delete Account"
                    : "Delete Account"}
                </span>
              </button>

              <button
                type="submit"
                disabled={saving}
                className="flex min-w-[84px] max-w-[480px] cursor-pointer items-center justify-center overflow-hidden rounded-xl h-10 px-4 bg-green-600 text-gray-50 text-sm font-bold leading-normal tracking-[0.015em] hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
              >
                <span className="truncate">
                  {saving ? "Saving..." : "Save Profile"}
                </span>
              </button>
            </div>

            {showDeleteConfirm && (
              <div className="mx-4 mb-4 bg-red-50 border border-red-200 rounded-lg p-4">
                <p className="text-sm text-red-800 mb-2">
                  Are you sure you want to delete your account? This action
                  cannot be undone.
                </p>
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  className="text-sm text-red-600 hover:text-red-800 underline"
                  disabled={saving}
                >
                  Cancel
                </button>
              </div>
            )}
          </form>
        )}
      </div>
    </div>
  );
}
