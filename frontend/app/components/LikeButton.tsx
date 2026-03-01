"use client";

import { useState } from "react";
import { Heart } from "lucide-react";

export function LikeButton({
  initialCount,
  initialLiked = false,
}: {
  initialCount: number;
  initialLiked?: boolean;
}) {
  const [likes, setLikes] = useState(initialCount);
  const [isLiked, setIsLiked] = useState(initialLiked);

  const toggleLike = () => {
    setIsLiked(!isLiked);
    setLikes(isLiked ? likes - 1 : likes + 1);
  };

  return (
    <button
      onClick={toggleLike}
      className={`flex items-center space-x-1 text-sm transition-colors ${
        isLiked ? "text-red-500" : "text-text-muted hover:text-red-500"
      }`}
    >
      <Heart className={`h-4 w-4 ${isLiked ? "fill-current" : ""}`} />
      <span>{likes}</span>
    </button>
  );
}
