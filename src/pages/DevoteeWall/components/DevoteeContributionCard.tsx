import React, { useState } from "react";
import { Heart, MessageCircle, Share2, MapPin, MoreHorizontal } from "lucide-react";
import CommentModal from "./CommentModal";
import { toast } from "sonner";

interface DevoteeContributionCardProps {
  userName: string;
  userAvatar?: string;
  templeName: string;
  location: string;
  comment: string;
  image: string;
  likes: number;
  comments: number;
  date: string;
}

const DevoteeContributionCard: React.FC<DevoteeContributionCardProps> = ({
  userName,
  userAvatar,
  templeName,
  location,
  comment,
  image,
  likes: initialLikes,
  comments,
  date,
}) => {
  const [isLiked, setIsLiked] = useState(false);
  const [likes, setLikes] = useState(initialLikes);
  const [isCommentModalOpen, setIsCommentModalOpen] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);

  const handleLike = () => {
    setIsAnimating(true);
    if (isLiked) {
      setLikes(prev => prev - 1);
    } else {
      setLikes(prev => prev + 1);
    }
    setIsLiked(!isLiked);
    setTimeout(() => setIsAnimating(false), 500);
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: `Spiritual Journey at ${templeName}`,
        text: `Check out ${userName}'s experience at ${templeName} on Namandarshan!`,
        url: window.location.href,
      }).catch(console.error);
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success("Link copied to clipboard!");
    }
  };

  return (
    <div className="bg-white rounded-[24px] shadow-sm border border-gray-100 overflow-hidden mb-8 transition-all hover:shadow-md group/card">
      {/* Post Header */}
      <div className="p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-orange-100 bg-orange-50 flex items-center justify-center">
            {userAvatar ? (
              <img src={userAvatar} alt={userName} className="w-full h-full object-cover" />
            ) : (
              <span className="text-orange-600 font-bold text-lg">{userName.charAt(0)}</span>
            )}
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h3 className="font-bold text-gray-900 leading-tight">{userName}</h3>
              <span className="w-1 h-1 rounded-full bg-gray-300"></span>
              <span className="text-xs text-orange-600 font-semibold">{templeName}</span>
            </div>
            <div className="flex items-center gap-1 text-[11px] text-gray-500 mt-0.5">
              <MapPin className="w-3 h-3 text-gray-400" />
              <span>{location}</span>
              <span className="mx-1">•</span>
              <span>{date}</span>
            </div>
          </div>
        </div>
        <button className="p-2 text-gray-400 hover:text-gray-600 transition-colors">
          <MoreHorizontal className="w-5 h-5" />
        </button>
      </div>

      {/* Caption Section */}
      <div className="px-5 pb-4">
        <p className="text-gray-800 text-[14.5px] leading-relaxed">
          {comment}
        </p>
      </div>

      {/* Media Content */}
      <div 
        className="relative aspect-[4/5] sm:aspect-video overflow-hidden bg-gray-900 mx-2 mb-2 rounded-[20px] cursor-pointer"
        onDoubleClick={handleLike}
      >
        <img
          src={image}
          alt={`Post by ${userName}`}
          className="w-full h-full object-cover transition-transform duration-700 group-hover/card:scale-105"
        />
        
        {/* Heart Pop Animation */}
        {isAnimating && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <Heart className="w-24 h-24 text-white/90 fill-white/90 animate-ping opacity-0" />
          </div>
        )}
      </div>

      {/* Action Bar */}
      <div className="px-5 py-4 border-t border-gray-50 bg-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-6">
            <button 
              onClick={handleLike}
              className={`flex items-center gap-2 transition-all duration-300 ${
                isLiked ? "text-red-500" : "text-gray-600 hover:text-red-500"
              }`}
            >
              <Heart 
                className={`w-6 h-6 transition-transform duration-300 ${
                  isLiked ? "fill-red-500 scale-110" : "scale-100"
                } ${isAnimating ? "animate-bounce" : ""}`} 
              />
              <span className="text-sm font-bold">{likes}</span>
            </button>
            
            <button 
              onClick={() => setIsCommentModalOpen(true)}
              className="flex items-center gap-2 text-gray-600 hover:text-blue-500 transition-colors"
            >
              <MessageCircle className="w-6 h-6" />
              <span className="text-sm font-bold">{comments}</span>
            </button>
            
            <button 
              onClick={handleShare}
              className="flex items-center gap-2 text-gray-600 hover:text-orange-600 transition-colors"
            >
              <Share2 className="w-6 h-6" />
            </button>
          </div>
          
          <div className="flex -space-x-2">
            {[1, 2, 3].map(i => (
              <div key={i} className="w-6 h-6 rounded-full border-2 border-white bg-gray-200 overflow-hidden">
                <img src={`https://i.pravatar.cc/30?u=${i + initialLikes}`} alt="" />
              </div>
            ))}
            <div className="text-[10px] text-gray-400 font-medium ml-2 self-center">
              + others
            </div>
          </div>
        </div>
      </div>

      {/* Modal Integration */}
      <CommentModal 
        isOpen={isCommentModalOpen} 
        onClose={() => setIsCommentModalOpen(false)} 
        templeName={templeName}
      />
    </div>
  );
};

export default DevoteeContributionCard;
