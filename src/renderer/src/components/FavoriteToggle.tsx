import React from 'react';

interface FavoriteToggleProps {
  isFavorite: boolean;
  onToggle: () => void;
}

export function FavoriteToggle({ isFavorite, onToggle }: FavoriteToggleProps): React.ReactElement {
  return (
    <button
      onClick={onToggle}
      className={`p-2 rounded-full transition-all focus:outline-none ${
        isFavorite 
          ? 'text-red-500 bg-red-500/10 hover:bg-red-500/20' 
          : 'text-gray-500 hover:text-gray-300 hover:bg-gray-800'
      }`}
      aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
    >
      <svg 
        xmlns="http://www.w3.org/2000/svg" 
        className="h-6 w-6" 
        fill={isFavorite ? "currentColor" : "none"} 
        viewBox="0 0 24 24" 
        stroke="currentColor"
        strokeWidth={isFavorite ? 0 : 2}
      >
        <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
      </svg>
    </button>
  );
}
