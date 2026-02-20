
import React, { useState } from 'react';
import { StarIcon } from './icons/Icons'; 

interface StarRatingProps {
  rating: number;
  onRatingChange?: (rating: number) => void;
  editable?: boolean;
  starCount?: number;
  size?: string;
}

const StarRating: React.FC<StarRatingProps> = ({
  rating,
  onRatingChange,
  editable = false,
  starCount = 5,
  size = 'w-6 h-6',
}) => {
  const [hoverRating, setHoverRating] = useState(0);

  const handleStarClick = (index: number) => {
    if (editable && onRatingChange) {
      onRatingChange(index);
    }
  };

  const handleMouseEnter = (index: number) => {
    if (editable) {
      setHoverRating(index);
    }
  };

  const handleMouseLeave = () => {
    if (editable) {
      setHoverRating(0);
    }
  };

  return (
    <div className="flex items-center">
      {[...Array(starCount)].map((_, i) => {
        const ratingValue = i + 1;
        const displayRating = hoverRating || rating;
        const isFilled = ratingValue <= displayRating;

        return (
          <button
            type="button"
            key={i}
            className={`bg-transparent border-none p-0 m-0 text-yellow-400 ${editable ? 'cursor-pointer' : 'cursor-default'}`}
            onClick={() => handleStarClick(ratingValue)}
            onMouseEnter={() => handleMouseEnter(ratingValue)}
            onMouseLeave={handleMouseLeave}
            aria-label={editable ? `Avaliar ${ratingValue} de ${starCount}` : `${rating} de ${starCount} estrelas`}
            disabled={!editable}
          >
            {isFilled ? (
              <StarIcon className={size} filled={true} />
            ) : (
              <StarIcon className={`${size} text-gray-300`} filled={false}/>
            )}
          </button>
        );
      })}
    </div>
  );
};

export default StarRating;