import React from 'react';

export default function Rating({ value = 0, numReviews = 0 }) {
  return (
    <div className="flex items-center gap-1 text-sm">
      {[1, 2, 3, 4, 5].map((star) => (
        <span key={star} className={star <= Math.round(value) ? 'text-amber-400' : 'text-gray-300'}>
          ★
        </span>
      ))}
      {numReviews > 0 && <span className="text-gray-400 ml-1">({numReviews})</span>}
    </div>
  );
}
