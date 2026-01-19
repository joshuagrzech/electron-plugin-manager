import React from 'react'

interface FavoriteToggleProps {
  isFavorite: boolean
  onToggle: () => void
  size?: 'sm' | 'md'
}

export function FavoriteToggle({
  isFavorite,
  onToggle,
  size = 'md'
}: FavoriteToggleProps): React.ReactElement {
  const iconSizes = {
    sm: 'h-4 w-4',
    md: 'h-6 w-6'
  }

  return (
    <button
      onClick={onToggle}
      className={`${size === 'md' ? 'p-2' : 'p-1'} rounded-full transition-all focus:outline-none ${
        isFavorite
          ? 'text-red-500 bg-red-500/10 hover:bg-red-500/20'
          : 'text-gray-500 hover:text-gray-300 hover:bg-gray-800'
      }`}
      aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        className={iconSizes[size]}
        fill={isFavorite ? 'currentColor' : 'none'}
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={isFavorite ? 0 : 2}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
        />
      </svg>
    </button>
  )
}
