import React from 'react';

interface StarRatingProps {
  rating: number; // 0 to 5
  onChange: (rating: number) => void;
}

export function StarRating({ rating, onChange }: StarRatingProps): React.ReactElement {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          onClick={() => onChange(star === rating ? 0 : star)}
          className={`text-2xl transition-colors focus:outline-none focus:scale-110 transform duration-150 ${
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
