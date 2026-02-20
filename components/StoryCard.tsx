import React, { useState, useRef, useEffect } from 'react';
import type { CommunityStory, User } from '../types';
import { useTranslations } from '../hooks/useTranslations';
import { UserIcon, CheckBadgeIcon, FlagIcon, WarningIcon, DotsHorizontalIcon } from './icons/Icons';

interface StoryCardProps {
    story: CommunityStory;
    currentUser: User | null;
    onReport: (storyId: string) => void;
}

const StoryCard: React.FC<StoryCardProps> = ({ story, currentUser, onReport }) => {
    const t = useTranslations();
    // Adjusted isOwner check to compare with the full name derived from currentUser
    const isOwner = currentUser && !story.authorName.toLowerCase().includes('anônimo') && story.authorName === `${currentUser.firstName} ${currentUser.lastName}`;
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

    if (story.status === 'reported') {
        return (
            <div className="snap-center flex-shrink-0 w-full md:w-1/2 lg:w-1/3 px-4 flex">
                <div className="bg-slate-800 rounded-xl border border-slate-700 p-8 text-center w-full flex flex-col justify-center items-center min-h-[300px]">
                    <WarningIcon className="w-10 h-10 mx-auto text-yellow-500 mb-4" />
                    <h4 className="font-semibold text-white">{t.report.reported_message_title}</h4>
                    <p className="text-sm text-slate-400">{t.report.reported_message_body}</p>
                </div>
            </div>
        );
    }

    return (
        <div className="snap-center flex-shrink-0 w-full md:w-1/2 lg:w-1/3 px-4 flex">
            <div className="relative bg-slate-800 p-8 rounded-xl shadow-lg border border-slate-700 flex flex-col w-full text-center min-h-[300px]">
                <p className="text-slate-300 mb-6 flex-grow text-lg leading-relaxed">
                    "{story.story}"
                </p>
                <div className="mt-auto pt-6 border-t border-slate-700">
                    <div className="flex flex-col items-center">
                        {story.authorPhotoUrl ? (
                            <img src={story.authorPhotoUrl} alt={story.authorName} className="w-12 h-12 rounded-full object-cover mb-3" />
                        ) : (
                            <div className="w-12 h-12 bg-slate-700 flex items-center justify-center rounded-full mb-3">
                                <UserIcon className="w-6 h-6 text-slate-400" />
                            </div>
                        )}
                        <div>
                            <div className="flex items-center justify-center gap-1.5">
                                <p className="font-bold text-white">{story.authorName}</p>
                                {story.authorVerified && (
                                    <div title={t.common.verifiedAccountTooltip}>
                                        <CheckBadgeIcon className="w-5 h-5 text-blue-400" />
                                    </div>
                                )}
                            </div>
                            <p className="text-sm text-slate-400">{story.authorRole}</p>
                        </div>
                    </div>
                </div>

                {currentUser && !isOwner && (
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
                                <button
                                    onClick={() => {
                                        onReport(story.id);
                                        setIsMenuOpen(false);
                                    }}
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

export default StoryCard;