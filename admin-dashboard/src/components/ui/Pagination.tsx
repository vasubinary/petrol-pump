"use client";

import React from "react";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
  onPageChange: (page: number) => void;
  onItemsPerPageChange?: (itemsPerPage: number) => void;
  loading?: boolean;
  itemsPerPageOptions?: number[];
  showInfo?: boolean;
  showItemsPerPage?: boolean;
}

export default function Pagination({
  currentPage,
  totalPages,
  totalItems,
  itemsPerPage,
  onPageChange,
  onItemsPerPageChange,
  loading = false,
  itemsPerPageOptions = [10, 20, 50, 100],
  showInfo = true,
  showItemsPerPage = true,
}: PaginationProps) {
  // Calculate display range
  const startItem = totalItems === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1;
  const endItem = Math.min(currentPage * itemsPerPage, totalItems);

  // Generate page numbers to display
  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    const maxVisible = 7; // Show up to 7 page buttons

    if (totalPages <= maxVisible) {
      // Show all pages if total pages is small
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      // Always show first page
      pages.push(1);

      if (currentPage <= 4) {
        // Near the start
        for (let i = 2; i <= 5; i++) {
          pages.push(i);
        }
        pages.push("ellipsis");
        pages.push(totalPages);
      } else if (currentPage >= totalPages - 3) {
        // Near the end
        pages.push("ellipsis");
        for (let i = totalPages - 4; i <= totalPages; i++) {
          pages.push(i);
        }
      } else {
        // In the middle
        pages.push("ellipsis");
        for (let i = currentPage - 1; i <= currentPage + 1; i++) {
          pages.push(i);
        }
        pages.push("ellipsis");
        pages.push(totalPages);
      }
    }

    return pages;
  };

  const pageNumbers = getPageNumbers();

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages && page !== currentPage && !loading) {
      onPageChange(page);
    }
  };

  const handlePrevious = () => {
    if (currentPage > 1 && !loading) {
      handlePageChange(currentPage - 1);
    }
  };

  const handleNext = () => {
    if (currentPage < totalPages && !loading) {
      handlePageChange(currentPage + 1);
    }
  };

  const handleFirst = () => {
    if (currentPage !== 1 && !loading) {
      handlePageChange(1);
    }
  };

  const handleLast = () => {
    if (currentPage !== totalPages && !loading) {
      handlePageChange(totalPages);
    }
  };

  if (totalPages <= 0) {
    return null;
  }

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginTop: "24px",
        paddingTop: "20px",
        borderTop: "1px solid #e5e7eb",
        flexWrap: "wrap",
        gap: "16px",
      }}
    >
      {/* Left side - Info and items per page */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "16px",
          flexWrap: "wrap",
        }}
      >
        {showInfo && (
          <div
            style={{
              fontSize: "14px",
              color: "#6b7280",
              display: "flex",
              alignItems: "center",
              gap: "4px",
            }}
          >
            <span>
              Showing <strong>{startItem}</strong> to <strong>{endItem}</strong> of{" "}
              <strong>{totalItems}</strong> results
            </span>
          </div>
        )}

        {showItemsPerPage && onItemsPerPageChange && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
            }}
          >
            <label
              style={{
                fontSize: "14px",
                color: "#6b7280",
                fontWeight: "500",
              }}
            >
              Show:
            </label>
            <select
              value={itemsPerPage}
              onChange={(e) => {
                const newItemsPerPage = Number(e.target.value);
                onItemsPerPageChange(newItemsPerPage);
              }}
              disabled={loading}
              style={{
                padding: "6px 12px",
                border: "1px solid #d1d5db",
                borderRadius: "6px",
                fontSize: "14px",
                backgroundColor: "white",
                cursor: loading ? "not-allowed" : "pointer",
                color: "#374151",
                outline: "none",
              }}
            >
              {itemsPerPageOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Right side - Pagination controls */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "4px",
        }}
      >
        {/* First page button */}
        <button
          onClick={handleFirst}
          disabled={currentPage === 1 || loading}
          title="First page"
          style={{
            padding: "8px 12px",
            border: "1px solid #d1d5db",
            borderRadius: "6px",
            backgroundColor: currentPage === 1 ? "#f9fafb" : "white",
            color: currentPage === 1 ? "#9ca3af" : "#374151",
            cursor: currentPage === 1 || loading ? "not-allowed" : "pointer",
            fontSize: "14px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            minWidth: "40px",
            transition: "all 0.2s ease",
            opacity: loading ? 0.6 : 1,
          }}
          onMouseEnter={(e) => {
            if (currentPage !== 1 && !loading) {
              e.currentTarget.style.backgroundColor = "#f3f4f6";
            }
          }}
          onMouseLeave={(e) => {
            if (currentPage !== 1 && !loading) {
              e.currentTarget.style.backgroundColor = "white";
            }
          }}
        >
          ««
        </button>

        {/* Previous button */}
        <button
          onClick={handlePrevious}
          disabled={currentPage === 1 || loading}
          title="Previous page"
          style={{
            padding: "8px 12px",
            border: "1px solid #d1d5db",
            borderRadius: "6px",
            backgroundColor: currentPage === 1 ? "#f9fafb" : "white",
            color: currentPage === 1 ? "#9ca3af" : "#374151",
            cursor: currentPage === 1 || loading ? "not-allowed" : "pointer",
            fontSize: "14px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            minWidth: "40px",
            transition: "all 0.2s ease",
            opacity: loading ? 0.6 : 1,
          }}
          onMouseEnter={(e) => {
            if (currentPage !== 1 && !loading) {
              e.currentTarget.style.backgroundColor = "#f3f4f6";
            }
          }}
          onMouseLeave={(e) => {
            if (currentPage !== 1 && !loading) {
              e.currentTarget.style.backgroundColor = "white";
            }
          }}
        >
          ‹
        </button>

        {/* Page numbers */}
        {pageNumbers.map((page, index) => {
          if (page === "ellipsis") {
            return (
              <span
                key={`ellipsis-${index}`}
                style={{
                  padding: "8px 4px",
                  color: "#9ca3af",
                  fontSize: "14px",
                }}
              >
                ...
              </span>
            );
          }

          const pageNum = page as number;
          const isActive = pageNum === currentPage;

          return (
            <button
              key={pageNum}
              onClick={() => handlePageChange(pageNum)}
              disabled={loading}
              style={{
                padding: "8px 12px",
                border: `1px solid ${isActive ? "#3b82f6" : "#d1d5db"}`,
                borderRadius: "6px",
                backgroundColor: isActive ? "#3b82f6" : "white",
                color: isActive ? "white" : "#374151",
                cursor: loading ? "not-allowed" : "pointer",
                fontSize: "14px",
                fontWeight: isActive ? "600" : "400",
                minWidth: "40px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transition: "all 0.2s ease",
                opacity: loading ? 0.6 : 1,
              }}
              onMouseEnter={(e) => {
                if (!isActive && !loading) {
                  e.currentTarget.style.backgroundColor = "#f3f4f6";
                  e.currentTarget.style.borderColor = "#9ca3af";
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive && !loading) {
                  e.currentTarget.style.backgroundColor = "white";
                  e.currentTarget.style.borderColor = "#d1d5db";
                }
              }}
            >
              {pageNum}
            </button>
          );
        })}

        {/* Next button */}
        <button
          onClick={handleNext}
          disabled={currentPage === totalPages || loading}
          title="Next page"
          style={{
            padding: "8px 12px",
            border: "1px solid #d1d5db",
            borderRadius: "6px",
            backgroundColor: currentPage === totalPages ? "#f9fafb" : "white",
            color: currentPage === totalPages ? "#9ca3af" : "#374151",
            cursor: currentPage === totalPages || loading ? "not-allowed" : "pointer",
            fontSize: "14px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            minWidth: "40px",
            transition: "all 0.2s ease",
            opacity: loading ? 0.6 : 1,
          }}
          onMouseEnter={(e) => {
            if (currentPage !== totalPages && !loading) {
              e.currentTarget.style.backgroundColor = "#f3f4f6";
            }
          }}
          onMouseLeave={(e) => {
            if (currentPage !== totalPages && !loading) {
              e.currentTarget.style.backgroundColor = "white";
            }
          }}
        >
          ›
        </button>

        {/* Last page button */}
        <button
          onClick={handleLast}
          disabled={currentPage === totalPages || loading}
          title="Last page"
          style={{
            padding: "8px 12px",
            border: "1px solid #d1d5db",
            borderRadius: "6px",
            backgroundColor: currentPage === totalPages ? "#f9fafb" : "white",
            color: currentPage === totalPages ? "#9ca3af" : "#374151",
            cursor: currentPage === totalPages || loading ? "not-allowed" : "pointer",
            fontSize: "14px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            minWidth: "40px",
            transition: "all 0.2s ease",
            opacity: loading ? 0.6 : 1,
          }}
          onMouseEnter={(e) => {
            if (currentPage !== totalPages && !loading) {
              e.currentTarget.style.backgroundColor = "#f3f4f6";
            }
          }}
          onMouseLeave={(e) => {
            if (currentPage !== totalPages && !loading) {
              e.currentTarget.style.backgroundColor = "white";
            }
          }}
        >
          »»
        </button>
      </div>
    </div>
  );
}

