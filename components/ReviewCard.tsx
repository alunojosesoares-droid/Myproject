

import React, { useState, useRef, useEffect } from 'react';
import type { Review, User } from '../types';
import StarRating from './StarRating';
import { PencilIcon, UserIcon, CheckBadgeIcon, FlagIcon, WarningIcon, DotsHorizontalIcon } from './icons/Icons';
import { useTranslations } from '../hooks/useTranslations';

interface ReviewCardProps {
  review: Review;
  onEdit?: (review: Review) => void;
  onReport?: (reviewId: string) => void;
  currentUser?: User | null;
}

const ReviewCard: React.FC<ReviewCardProps> = ({ review, onEdit, onReport, currentUser }) => {
  const t = useTranslations();
  const authorName = review.isAnonymous ? t.common.anonymous : review.author;
  const authorDetails = `${t.translateData(review.authorRole)} - ${t.translateData(review.authorInstitution)}`;
  
  // Adjusted isOwner check to compare with the full name derived from currentUser
  const isOwner = currentUser && !review.isAnonymous && review.author === `${currentUser.firstName} ${currentUser.lastName}`;

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
        if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
            setIsMenuOpen(false);
        }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
        document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [menuRef]);

  if (review.status === 'reported') {
    return (
      <div className="bg-slate-800 rounded-xl border border-slate-700 p-6 text-center">
        <WarningIcon className="w-10 h-10 mx-auto text-yellow-500 mb-4" />
        <h4 className="font-semibold text-white">{t.report.reported_message_title}</h4>
        <p className="text-sm text-slate-400">{t.report.reported_message_body}</p>
      </div>
    );
  }

  return (
    <div className="relative bg-slate-800 rounded-xl shadow-md border border-slate-700 p-6">
      {/* Header */}
      <div className="flex justify-between items-start text-left">
        <div className="flex items-center gap-4">
            {review.isAnonymous ? (
                <div className="w-12 h-12 bg-slate-700 flex-shrink-0 flex items-center justify-center rounded-full">
                    <UserIcon className="w-6 h-6 text-slate-400" />
                </div>
            ) : review.authorPhotoUrl ? (
                <img src={review.authorPhotoUrl} alt={authorName} className="w-12 h-12 rounded-full object-cover flex-shrink-0" />
            ) : (
                <div className="w-12 h-12 bg-slate-700 flex-shrink-0 flex items-center justify-center rounded-full">
                    <UserIcon className="w-6 h-6 text-slate-400" />
                </div>
            )}
            <div>
                <div className="flex items-center gap-2">
                    <h3 className="text-xl font-bold text-white">{authorName}</h3>
                    {!review.isAnonymous && review.authorVerified && (
                        <div title={t.common.verifiedAccountTooltip}>
                            <CheckBadgeIcon className="w-5 h-5 text-blue-400" />
                        </div>
                    )}
                </div>
                <p className="text-sm text-slate-400">{authorDetails}</p>
                <p className="text-sm text-slate-500 mt-1">
                    {new Date(review.date).toLocaleDateString('pt-BR')}
                </p>
            </div>
        </div>
        <div className="absolute top-6 right-6 flex-shrink-0 ml-4">
          <div className="flex flex-col items-end">
            <StarRating rating={review.overallRating} />
            <span className="text-xs text-slate-500 mt-1">Média Geral</span>
          </div>
        </div>
      </div>

      {/* Comment */}
      {review.comment && (
        <div className="mt-4 pt-4 border-t border-slate-700">
          <p className="text-slate-300 italic">"{review.comment}"</p>
        </div>
      )}
      
      {/* Menu */}
      {currentUser && ((isOwner && onEdit) || (!isOwner && onReport)) && (
        <div ref={menuRef} className="absolute bottom-4 right-4">
            <button
                onClick={() => setIsMenuOpen(prev => !prev)}
                className="text-slate-400 hover:text-white transition-colors p-1 rounded-full hover:bg-slate-700"
                aria-label={t.common.options}
            >
                <DotsHorizontalIcon className="w-5 h-5" />
            </button>
            {isMenuOpen && (
                <div className="absolute bottom-full right-0 mb-2 w-48 bg-slate-900 border border-slate-700 rounded-lg shadow-lg z-10 p-1">
                    {isOwner && onEdit && (
                        <button
                            onClick={() => { onEdit(review); setIsMenuOpen(false); }}
                            className="w-full flex items-center gap-2 px-3 py-2 text-sm text-slate-300 hover:bg-slate-700/80 rounded-md transition-colors"
                        >
                            <PencilIcon className="w-4 h-4 text-yellow-400" />
                            <span>{t.advisorPage.editButtonTooltip}</span>
                        </button>
                    )}
                    {!isOwner && onReport && (
                        <button
                            onClick={() => { onReport(review.id); setIsMenuOpen(false); }}
                            className="w-full flex items-center gap-2 px-3 py-2 text-sm text-slate-300 hover:bg-slate-700/80 rounded-md transition-colors"
                        >
                            <FlagIcon className="w-4 h-4 text-red-400" />
                            <span>{t.report.button_tooltip}</span>
                        </button>
                    )}
                </div>
            )}
        </div>
      )}
    </div>
  );
};

export default ReviewCard;