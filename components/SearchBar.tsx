import React from "react";

interface SearchBarProps {
  placeholder?: string;
  onClick?: () => void;
  value?: string;
  onChange?: (val: string) => void;
}

const SearchBar: React.FC<SearchBarProps> = ({
  placeholder = "Search",
  onClick,
  value = "",
  onChange,
}) => {
  const isInput = typeof onChange === "function";

  return (
    <div
      className="bg-white shadow-lg rounded-2xl p-4 flex items-center space-x-3
      border border-gray-100 transition-all
      focus-within:border-gray-300"
      onClick={(e) => e.stopPropagation()} // prevents map click
    >
      {/* Search Icon */}
      <svg
        className="w-5 h-5 text-gray-400 flex-shrink-0"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
        />
      </svg>

      {/* INPUT MODE */}
      {isInput ? (
        <input
          type="text"
          value={value}
          placeholder={placeholder}
          className="flex-1 font-medium text-gray-800 bg-transparent
          placeholder-gray-400 focus:outline-none focus:ring-0"
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && value.trim()) {
              e.preventDefault();
              onClick?.();
            }
          }}
          onFocus={(e) => {
            // prevents dark text selection highlight
            const len = e.target.value.length;
            e.target.setSelectionRange(len, len);
          }}
        />
      ) : (
        /* CLICKABLE MODE */
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onClick?.();
          }}
          className="text-gray-400 font-medium flex-1 text-left select-none"
        >
          {placeholder}
        </button>
      )}
    </div>
  );
};

export default SearchBar;
