import React, { useState } from 'react';
import { useTranslations } from '../hooks/useTranslations';
import StarRating from './StarRating';
import { XIcon, CheckCircleIcon } from './icons/Icons';
import { moderateContent } from '../lib/moderation';

interface RatingModalProps {
  onClose: () => void;
  onSubmit: (rating: number, comment: string) => void;
}

const MAX_COMMENT_LENGTH = 1000;

const RatingModal: React.FC<RatingModalProps> = ({ onClose, onSubmit }) => {
    const t = useTranslations();
    const [rating, setRating] = useState(0);
    const [comment, setComment] = useState('');
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (rating === 0) {
            alert(t.home.ratingModal.ratingRequired);
            return;
        }

        setIsSubmitting(true);
        try {
            const moderationResult = await moderateContent(comment, t);
            if (!moderationResult.isAppropriate) {
                alert(`${t.moderation.inappropriate_content_alert}\n${t.moderation.blocked_reason} ${moderationResult.reasonLabel}`);
                return;
            }

            if (moderationResult.moderationSkipped) {
                alert(t.moderation.moderation_failed_warning);
            }

            onSubmit(rating, comment);
            setIsSubmitted(true);
            setTimeout(() => {
                onClose();
            }, 2500);
        } catch (error) {
            console.error("An unexpected error occurred during rating submission:", error);
            alert("Ocorreu um erro inesperado ao enviar a avaliação.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div
            className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4"
            onClick={isSubmitted ? undefined : onClose}
            aria-modal="true"
            role="dialog"
        >
            <div
                className="relative bg-slate-800 rounded-2xl shadow-2xl w-full max-w-lg border border-slate-700 animate-fade-in-up flex flex-col"
                onClick={(e) => e.stopPropagation()}
            >
                {!isSubmitted && (
                    <button
                        onClick={onClose}
                        className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors"
                        aria-label={t.home.ratingModal.cancelButton}
                    >
                        <XIcon className="w-6 h-6" />
                    </button>
                )}
                
                <div className="p-6 md:p-8">
                    {isSubmitted ? (
                        <div className="text-center py-8 flex flex-col items-center justify-center">
                            <CheckCircleIcon className="w-16 h-16 text-green-400 mb-4" />
                            <h2 className="text-2xl font-bold text-white font-serif">{t.home.ratingModal.successTitle}</h2>
                            <p className="text-slate-400 mt-2">{t.home.ratingModal.successBody}</p>
                        </div>
                    ) : (
                        <>
                            <div className="text-center mb-6">
                                <h2 className="text-2xl font-bold text-white font-serif">{t.home.ratingModal.title}</h2>
                                <p className="text-slate-400 mt-2">{t.home.ratingModal.subtitle}</p>
                            </div>

                            <form onSubmit={handleSubmit} className="space-y-6">
                                <div className="flex flex-col items-center">
                                    <label className="block text-sm font-medium text-slate-200 mb-3">{t.home.ratingModal.ratingLabel}</label>
                                    <StarRating rating={rating} onRatingChange={setRating} editable={true} size="w-8 h-8" />
                                </div>
                                
                                <div>
                                    <label htmlFor="comment" className="block text-sm font-medium text-slate-200 mb-2">{t.home.ratingModal.commentLabel}</label>
                                    <textarea
                                        id="comment"
                                        value={comment}
                                        onChange={(e) => setComment(e.target.value)}
                                        maxLength={MAX_COMMENT_LENGTH}
                                        rows={4}
                                        className="w-full bg-slate-900 border border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500 text-white placeholder-slate-500 p-3"
                                        placeholder={t.home.ratingModal.commentPlaceholder}
                                    />
                                    <p className="text-xs text-slate-500 text-right mt-1">{comment.length}/{MAX_COMMENT_LENGTH}</p>
                                </div>

                                <div className="flex justify-end gap-4 pt-2">
                                    <button
                                        type="button"
                                        onClick={onClose}
                                        className="bg-slate-600 hover:bg-slate-500 text-white font-bold py-2 px-4 rounded-lg transition-colors"
                                    >
                                        {t.home.ratingModal.cancelButton}
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={isSubmitting}
                                        className="bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-2 px-6 rounded-lg transition-colors disabled:bg-slate-500 disabled:cursor-not-allowed"
                                    >
                                        {isSubmitting ? t.moderation.checking_content : t.home.ratingModal.submitButton}
                                    </button>
                                </div>
                            </form>
                        </>
                    )}
                </div>
            </div>
            <style>{`
                @keyframes fade-in-up {
                    from {
                        opacity: 0;
                        transform: translateY(20px) scale(0.95);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0) scale(1);
                    }
                }
                .animate-fade-in-up {
                    animation: fade-in-up 0.3s ease-out forwards;
                }
            `}</style>
        </div>
    );
};

export default RatingModal;