import React, { useState, useRef, useEffect } from 'react';
import type { Testimonial, User } from '../types';
import { useTranslations } from '../hooks/useTranslations';
import StarRating from './StarRating';
import { QuoteIcon, DotsHorizontalIcon, FlagIcon, WarningIcon } from './icons/Icons';

interface TestimonialCardProps {
  testimonial: Testimonial;
  currentUser: User | null;
  onReport: (id: string) => void;
  avatarColor: string;
}

const TestimonialCard: React.FC<TestimonialCardProps> = ({ testimonial, currentUser, onReport, avatarColor }) => {
    const t = useTranslations();
    // Adjusted isOwner check to compare with the user's ID directly
    const isOwner = currentUser && testimonial.author_id === currentUser.id;
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setIsMenuOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [menuRef]);

    if (testimonial.status === 'reported') {
         return (
            <div className="snap-center flex-shrink-0 w-full md:w-1/2 lg:w-1/3 px-4 flex">
                <div className="bg-slate-800 rounded-xl border border-slate-700 p-8 w-full flex flex-col justify-center items-center text-center min-h-[300px]">
                    <WarningIcon className="w-10 h-10 mx-auto text-yellow-500 mb-4" />
                    <h4 className="font-semibold text-white">{t.report.reported_message_title}</h4>
                    <p className="text-sm text-slate-400">{t.report.reported_message_body}</p>
                </div>
            </div>
        );
    }

    return (
        <div className="snap-center flex-shrink-0 w-full md:w-1/2 lg:w-1/3 px-4 flex">
            <div className="relative bg-slate-800 p-8 rounded-xl shadow-lg border border-slate-700 flex flex-col w-full">
                <QuoteIcon className="w-12 h-12 text-yellow-400 opacity-50 mb-4" />
                <div className="mb-4">
                    <StarRating rating={testimonial.rating} editable={false} />
                </div>
                <p className="text-slate-300 mb-6 flex-grow">
                    "{testimonial.quote}"
                </p>
                <div className="flex items-center">
                    <div className={`w-12 h-12 rounded-full ${avatarColor} flex items-center justify-center text-white font-bold text-xl mr-4`}>
                        {testimonial.author_name.charAt(0)}
                    </div>
                    <div>
                        <p className="font-bold text-white">{testimonial.author_name}</p>
                        <p className="text-sm text-slate-400">{t.translateData(testimonial.author_role)}</p>
                    </div>
                </div>

                {currentUser && !isOwner && (
                     <div ref={menuRef} className="absolute bottom-4 right-4">
                        <button
                            onClick={() => setIsMenuOpen(prev => !prev)}
                            className="text-slate-400 hover:text-white transition-colors p-1 rounded-full hover:bg-slate-700"
                            title="Opções"
                        >
                            <DotsHorizontalIcon className="w-5 h-5" />
                        </button>
                        {isMenuOpen && (
                            <div className="absolute bottom-full right-0 mb-2 w-48 bg-slate-900 border border-slate-700 rounded-lg shadow-lg z-10 p-1">
                                <button
                                    onClick={() => { onReport(testimonial.id); setIsMenuOpen(false); }}
                                    className="w-full flex items-center gap-2 px-3 py-2 text-sm text-slate-300 hover:bg-slate-700/80 rounded-md transition-colors"
                                >
                                    <FlagIcon className="w-4 h-4 text-red-400" />
                                    <span>{t.report.button_tooltip}</span>
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default TestimonialCard;