import React from "react";
import { FiStar } from "react-icons/fi";

const RatingStars = ({ rating }) => (
  <div className="flex items-center">
    {[...Array(5)].map((_, i) => (
      <FiStar
        key={i}
        className={`w-3 h-3 ${
          i < Math.floor(rating) ? "text-yellow-400 fill-current" : "text-gray-300"
        }`}
      />
    ))}
    <span className="ml-1 text-xs text-gray-600">{rating}</span>
  </div>
);

export default RatingStars; 