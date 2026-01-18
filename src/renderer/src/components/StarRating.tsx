import React from 'react';

interface StarRatingProps {
  rating: number; // 0 to 5
  onChange: (rating: number) => void;
  size?: 'sm' | 'md' | 'lg';
}

export function StarRating({ rating, onChange, size = 'md' }: StarRatingProps): React.ReactElement {
  const sizeClasses = {
    sm: 'text-sm gap-0.5',
    md: 'text-2xl gap-1',
    lg: 'text-4xl gap-2'
  };

  return (
    <div className={`flex ${sizeClasses[size]}`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          onClick={() => onChange(star === rating ? 0 : star)}
          className={`transition-colors focus:outline-none transform duration-150 ${
            size === 'md' ? 'focus:scale-110' : ''
          } ${
            star <= rating ? 'text-yellow-400' : 'text-gray-600 hover:text-gray-500'
          }`}
          aria-label={`Rate ${star} stars`}
        >
          ★
        </button>
      ))}
    </div>
  );
}
