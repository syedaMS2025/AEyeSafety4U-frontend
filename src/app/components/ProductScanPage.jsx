"use client";

import { useState } from "react";
import { scanAPI } from "../services/api";
import LoadingSpinner from "./LoadingSpinner";

export default function ProductScanPage() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [scanResult, setScanResult] = useState(null);
  const [error, setError] = useState("");

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setSelectedFile(file);
    setScanResult(null);
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedFile) return;

    setIsLoading(true);
    setError("");

    try {
      const result = await scanAPI.scanProduct(selectedFile);
      setScanResult(result);
    } catch (error) {
      setError(error.message || "Failed to scan product. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const getRiskColor = (score) => {
    if (score <= 3) return "text-green-600 bg-green-100";
    if (score <= 6) return "text-yellow-600 bg-yellow-100";
    return "text-red-600 bg-red-100";
  };

  const getRiskLabel = (score) => {
    if (score <= 3) return "Low Risk";
    if (score <= 6) return "Medium Risk";
    return "High Risk";
  };

  return (
    <div className="flex flex-1 justify-center py-3 sm:py-5 px-4 sm:px-6 lg:px-40">
      <div className="flex flex-col max-w-[960px] flex-1">
        <div className="p-2 sm:p-4">
          <div
            className="flex min-h-[320px] sm:min-h-[480px] flex-col gap-4 sm:gap-6 rounded-lg items-center justify-center p-4 sm:p-6 relative overflow-hidden group cursor-pointer transition-all duration-500 hover:scale-[1.02]"
            style={{
              backgroundImage:
                "url('/national-nutrition-week-wallpaper-healthy-eating-background-nutrition-awareness-balanced-diet_980716-17059.avif')",
              backgroundSize: "cover",
              backgroundPosition: "center",
              backgroundRepeat: "no-repeat",
            }}
          >
            <div className="absolute inset-0 bg-black/40 rounded-lg"></div>
            <div className="flex flex-col gap-2 text-center relative z-10">
              <h1
                className="text-white text-2xl sm:text-4xl lg:text-5xl font-black leading-tight tracking-[-0.033em] drop-shadow-2xl"
                style={{
                  textShadow:
                    "2px 2px 8px rgba(0,0,0,0.8), 0 0 20px rgba(0,0,0,0.6)",
                }}
              >
                Scan Smarter, Eat Safer
              </h1>
              <h2
                className="text-white text-xs sm:text-sm lg:text-base font-normal leading-normal px-2 drop-shadow-xl"
                style={{
                  textShadow:
                    "1px 1px 6px rgba(0,0,0,0.8), 0 0 15px rgba(0,0,0,0.5)",
                }}
              >
                AEye4Safety AI analyzes product ingredients to detect allergens,
                additives, and harmful substances, providing detailed health
                insights for a safer lifestyle.
              </h2>
            </div>
            <button
              onClick={() => document.getElementById("file-upload").click()}
              className="relative z-10 flex min-w-[84px] max-w-[320px] sm:max-w-[480px] cursor-pointer items-center justify-center overflow-hidden rounded-lg h-10 px-4 sm:h-12 sm:px-5 bg-white/20 backdrop-blur-sm text-white text-sm font-bold leading-normal tracking-[0.015em] sm:text-base hover:bg-white/30 transition-all duration-300 border border-white/30 shadow-lg hover:shadow-xl"
            >
              <span className="truncate">Upload Product Image</span>
            </button>
          </div>
        </div>

        <div className="flex flex-col p-2 sm:p-4">
          {error && (
            <div className="mb-4 sm:mb-6 bg-red-50 border border-red-200 rounded-lg p-3 sm:p-4">
              <p className="text-sm text-red-800">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="flex flex-col items-center gap-4 sm:gap-6 rounded-lg border-2 border-dashed border-green-200 px-4 sm:px-6 py-8 sm:py-14 hover:border-green-400 transition-colors">
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
                id="file-upload"
              />
              <div className="flex max-w-[480px] flex-col items-center gap-2">
                <p className="text-gray-900 text-base sm:text-lg font-bold leading-tight tracking-[-0.015em] max-w-[480px] text-center">
                  Drag and drop or select an image
                </p>
                <p className="text-gray-700 text-xs sm:text-sm font-normal leading-normal max-w-[480px] text-center px-2">
                  Upload an image of a food product label to analyze its
                  ingredients and nutrition facts.
                </p>
              </div>
              <button
                type="button"
                onClick={() => document.getElementById("file-upload").click()}
                className="flex min-w-[84px] max-w-[320px] sm:max-w-[480px] cursor-pointer items-center justify-center overflow-hidden rounded-lg h-10 px-4 bg-green-100 text-green-700 text-sm font-bold leading-normal tracking-[0.015em] hover:bg-green-200 transition-colors"
              >
                <span className="truncate">Select Image</span>
              </button>
              {selectedFile && (
                <p className="text-xs sm:text-sm text-green-600 font-medium text-center">
                  Selected: {selectedFile.name}
                </p>
              )}
            </div>

            {selectedFile && (
              <div className="mt-4 flex justify-center">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="flex min-w-[84px] max-w-[480px] cursor-pointer items-center justify-center overflow-hidden rounded-lg h-12 px-6 bg-green-600 text-white text-base font-bold leading-normal tracking-[0.015em] hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                >
                  {isLoading ? "Analyzing..." : "Analyze Product"}
                </button>
              </div>
            )}
          </form>
        </div>

        {isLoading && (
          <div className="mx-4">
            <LoadingSpinner
              message="Analyzing your product... Please wait while we process your image and analyze the ingredients."
              size="medium"
            />
          </div>
        )}

        {scanResult && (
          <div className="bg-white shadow-2xl rounded-xl p-8 mx-4 border border-gray-100 drop-shadow-xl" style={{ boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25), 0 0 0 1px rgba(0, 0, 0, 0.05)' }}>
            <div className="flex items-center mb-8">
              <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-green-500 to-blue-600 rounded-xl flex items-center justify-center mr-4 shadow-2xl">
                <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd" />
                </svg>
              </div>
              <h3 className="text-3xl font-bold text-gray-900">
                Analysis Results
              </h3>
            </div>

            {scanResult ? (
              <div className="space-y-6">
                {(() => {
                  // Handle both old and new API response formats
                  const actualResult = scanResult.scan_result || scanResult;
                  const analysisText = actualResult.analysis;

                  if (!analysisText) {
                    return (
                      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                        <h4 className="text-lg font-semibold text-gray-800 mb-3">
                          Raw Analysis Results:
                        </h4>
                        <pre className="bg-white border rounded p-3 overflow-auto text-sm text-gray-700 whitespace-pre-wrap max-h-96">
                          {JSON.stringify(scanResult, null, 2)}
                        </pre>
                      </div>
                    );
                  }

                  // Extract safety status
                  const safetyStatusMatch = analysisText.match(
                    /SAFETY STATUS:\s*(\w+)/i
                  );
                  const safetyStatus = safetyStatusMatch
                    ? safetyStatusMatch[1].toUpperCase()
                    : null;

                  // Get safety display configuration
                  const getSafetyDisplay = (status) => {
                    switch (status) {
                      case "SAFE":
                        return {
                          bgColor: "bg-green-50",
                          borderColor: "border-green-400",
                          textColor: "text-green-800",
                          badgeColor: "bg-green-100 text-green-800",
                          icon: (
                            <svg
                              className="w-6 h-6"
                              fill="currentColor"
                              viewBox="0 0 20 20"
                            >
                              <path
                                fillRule="evenodd"
                                d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                                clipRule="evenodd"
                              />
                            </svg>
                          ),
                          label: "SAFE",
                        };
                      case "UNSAFE":
                      case "DANGER":
                      case "HARMFUL":
                        return {
                          bgColor: "bg-red-50",
                          borderColor: "border-red-400",
                          textColor: "text-red-800",
                          badgeColor: "bg-red-100 text-red-800",
                          icon: (
                            <svg
                              className="w-6 h-6"
                              fill="currentColor"
                              viewBox="0 0 20 20"
                            >
                              <path
                                fillRule="evenodd"
                                d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                                clipRule="evenodd"
                              />
                            </svg>
                          ),
                          label: "UNSAFE",
                        };
                      case "WARNING":
                      case "CAUTION":
                      case "MODERATE":
                        return {
                          bgColor: "bg-yellow-50",
                          borderColor: "border-yellow-400",
                          textColor: "text-yellow-800",
                          badgeColor: "bg-yellow-100 text-yellow-800",
                          icon: (
                            <svg
                              className="w-6 h-6"
                              fill="currentColor"
                              viewBox="0 0 20 20"
                            >
                              <path
                                fillRule="evenodd"
                                d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                                clipRule="evenodd"
                              />
                            </svg>
                          ),
                          label: "WARNING",
                        };
                      default:
                        return {
                          bgColor: "bg-gray-50",
                          borderColor: "border-gray-400",
                          textColor: "text-gray-800",
                          badgeColor: "bg-gray-100 text-gray-800",
                          icon: (
                            <svg
                              className="w-6 h-6"
                              fill="currentColor"
                              viewBox="0 0 20 20"
                            >
                              <path
                                fillRule="evenodd"
                                d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-3a1 1 0 00-.867.5 1 1 0 11-1.731-1A3 3 0 0113 8a3.001 3.001 0 01-2 2.83V11a1 1 0 11-2 0v-1a1 1 0 011-1 1 1 0 100-2zm0 8a1 1 0 100-2 1 1 0 000 2z"
                                clipRule="evenodd"
                              />
                            </svg>
                          ),
                          label: status || "UNKNOWN",
                        };
                    }
                  };

                  const safetyDisplay = getSafetyDisplay(safetyStatus);

                  // Parse the analysis text into sections
                  const parseAnalysis = (text) => {
                    // Remove safety status line and clean text
                    let cleanText = text
                      .replace(/SAFETY STATUS:\s*\w+\s*/i, "")
                      .trim();

                    const sections = [];
                    const lines = cleanText.split("\n");
                    let currentSection = null;
                    let currentItems = [];

                    for (const line of lines) {
                      const trimmed = line.trim();

                      if (!trimmed) continue;

                      // Check for section headers (uppercase lines ending with colon)
                      if (
                        trimmed.endsWith(":") &&
                        trimmed === trimmed.toUpperCase()
                      ) {
                        // Save previous section
                        if (currentSection && currentItems.length > 0) {
                          sections.push({
                            title: currentSection,
                            items: currentItems,
                          });
                        }
                        // Start new section
                        currentSection = trimmed;
                        currentItems = [];
                      } else if (currentSection) {
                        // Clean and add item to current section
                        let cleanItem = trimmed
                          .replace(/^[•\-\*]\s*/, "")
                          .replace(/^\d+\.\s*/, "") // Remove numbered list markers
                          .trim();
                        
                        if (cleanItem) {
                          currentItems.push(cleanItem);
                        }
                      } else {
                        // Handle content that appears before any section headers
                        if (trimmed) {
                          let cleanItem = trimmed
                            .replace(/^[•\-\*]\s*/, "")
                            .replace(/^\d+\.\s*/, "")
                            .trim();
                          
                          if (cleanItem) {
                            // Create a general section if none exists
                            if (!currentSection) {
                              currentSection = "OVERVIEW:";
                              currentItems = [];
                            }
                            currentItems.push(cleanItem);
                          }
                        }
                      }
                    }

                    // Don't forget the last section
                    if (currentSection && currentItems.length > 0) {
                      sections.push({
                        title: currentSection,
                        items: currentItems,
                      });
                    }

                    return sections;
                  };

                  const sections = parseAnalysis(analysisText);

                  return (
                    <>
                      {/* Safety Status Badge */}
                      {safetyDisplay && (
                        <div
                          className={`${safetyDisplay.bgColor} border-l-4 ${safetyDisplay.borderColor} p-6 rounded-r-lg shadow-sm`}
                        >
                          <div className="flex items-center justify-between">
                            <h4
                              className={`text-xl font-semibold ${safetyDisplay.textColor} flex items-center`}
                            >
                              <span className="mr-3 p-2 rounded-full bg-white/50">
                                {safetyDisplay.icon}
                              </span>
                              <span>Safety Assessment</span>
                            </h4>
                            <span
                              className={`px-4 py-2 rounded-full text-sm font-bold ${safetyDisplay.badgeColor} shadow-sm border border-white/20`}
                            >
                              {safetyDisplay.label}
                            </span>
                          </div>
                          <p className={`mt-3 text-sm ${safetyDisplay.textColor} opacity-90`}>
                            {safetyStatus === 'SAFE' 
                              ? 'This product appears to be safe for consumption based on the ingredient analysis.'
                              : safetyStatus === 'UNSAFE' || safetyStatus === 'DANGER' || safetyStatus === 'HARMFUL'
                              ? 'This product may contain harmful ingredients. Please review the detailed analysis below.'
                              : 'This product requires caution. Please review the analysis for specific concerns.'
                            }
                          </p>
                        </div>
                      )}

                      {/* Analysis Sections */}
                      <div className="bg-gradient-to-br from-gray-50 to-gray-100 border border-gray-200 rounded-xl p-8 shadow-sm">
                        <h4 className="text-2xl font-semibold text-gray-800 mb-8 flex items-center">
                          <div className="flex-shrink-0 w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center mr-4">
                            <svg
                              className="w-5 h-5 text-white"
                              fill="currentColor"
                              viewBox="0 0 20 20"
                            >
                              <path
                                fillRule="evenodd"
                                d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z"
                                clipRule="evenodd"
                              />
                            </svg>
                          </div>
                          Detailed Analysis
                        </h4>

                        <div className="bg-white border rounded-lg p-6 space-y-8">
                          {sections.length > 0 ? (
                            sections.map((section, index) => {
                              // Get section-specific styling
                              const getSectionStyle = (title) => {
                                const lowerTitle = title.toLowerCase();
                                if (lowerTitle.includes('safety') || lowerTitle.includes('assessment')) {
                                  return {
                                    iconColor: 'text-blue-600',
                                    bgColor: 'bg-blue-50',
                                    borderColor: 'border-l-blue-400',
                                    icon: (
                                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 5.225-3.34 9.67-8 11.317C5.34 16.67 2 12.225 2 7c0-.682.057-1.35.166-2.001zm11.541 3.708a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                      </svg>
                                    )
                                  };
                                } else if (lowerTitle.includes('recommendation')) {
                                  return {
                                    iconColor: 'text-green-600',
                                    bgColor: 'bg-green-50',
                                    borderColor: 'border-l-green-400',
                                    icon: (
                                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                      </svg>
                                    )
                                  };
                                } else if (lowerTitle.includes('risk') || lowerTitle.includes('warning')) {
                                  return {
                                    iconColor: 'text-red-600',
                                    bgColor: 'bg-red-50',
                                    borderColor: 'border-l-red-400',
                                    icon: (
                                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                                      </svg>
                                    )
                                  };
                                }
                                // Default styling
                                return {
                                  iconColor: 'text-gray-600',
                                  bgColor: 'bg-gray-50',
                                  borderColor: 'border-l-gray-400',
                                  icon: (
                                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                                      <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd" />
                                    </svg>
                                  )
                                };
                              };

                              const sectionStyle = getSectionStyle(section.title);
                              
                              return (
                                <div key={index} className={`${sectionStyle.bgColor} border-l-4 ${sectionStyle.borderColor} rounded-r-lg p-6`}>
                                  <h5 className={`text-lg font-bold ${sectionStyle.iconColor} mb-4 flex items-center`}>
                                    <span className="mr-3">{sectionStyle.icon}</span>
                                    {section.title.replace(':', '')}
                                  </h5>
                                  <ul className="space-y-3">
                                    {section.items.map((item, itemIndex) => (
                                      <li
                                        key={itemIndex}
                                        className="flex items-start"
                                      >
                                        <span className={`inline-block w-2 h-2 ${sectionStyle.iconColor.replace('text-', 'bg-')} rounded-full mt-2 mr-4 flex-shrink-0`}></span>
                                        <span className="text-gray-800 leading-relaxed text-sm">
                                          {item}
                                        </span>
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              );
                            })
                          ) : (
                            <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
                              <pre className="text-sm text-gray-700 whitespace-pre-wrap font-sans leading-relaxed">
                                {analysisText}
                              </pre>
                            </div>
                          )}
                        </div>
                      </div>
                    </>
                  );
                })()}

                {(scanResult.scan_result?.processing_time || scanResult.processing_time) && (
                  <div className="mt-8 pt-6 border-t border-gray-200">
                    <div className="flex items-center justify-center">
                      <div className="bg-white rounded-xl shadow-sm border border-gray-100 px-6 py-4">
                        <div className="flex items-center space-x-3">
                          <div className="flex-shrink-0">
                            <div className="w-10 h-10 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-full flex items-center justify-center">
                              <svg
                                className="w-5 h-5 text-white"
                                fill="currentColor"
                                viewBox="0 0 20 20"
                              >
                                <path
                                  fillRule="evenodd"
                                  d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z"
                                  clipRule="evenodd"
                                />
                              </svg>
                            </div>
                          </div>
                          <div className="flex flex-col">
                            <span className="text-sm font-medium text-gray-600">Analysis Completed</span>
                            <div className="flex items-baseline space-x-1">
                              <span className="text-2xl font-bold text-gray-900">
                                {((scanResult.scan_result?.processing_time || scanResult.processing_time) < 1) 
                                  ? (scanResult.scan_result?.processing_time || scanResult.processing_time).toFixed(1)
                                  : Math.round(scanResult.scan_result?.processing_time || scanResult.processing_time)
                                }
                              </span>
                              <span className="text-sm font-medium text-gray-500">
                                {((scanResult.scan_result?.processing_time || scanResult.processing_time) === 1) ? 'second' : 'seconds'}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-gray-500">No analysis results available</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
