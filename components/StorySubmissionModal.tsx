import React, { useState } from 'react';
import type { User } from '../types';
import { XIcon, PaperAirplaneIcon } from './icons/Icons';
import { useTranslations } from '../hooks/useTranslations';
import { moderateContent } from '../lib/moderation';
import { supabase } from '../lib/supabaseClient';
import { IS_PREVIEW_MODE } from '../config';
import { mockCommunityStories } from '../data/stories';

interface StorySubmissionModalProps {
  user: User | null;
  onClose: () => void;
  onStorySubmit: () => void;
}

const MAX_STORY_LENGTH = 1500;

const StorySubmissionModal: React.FC<StorySubmissionModalProps> = ({ user, onClose, onStorySubmit }) => {
    const t = useTranslations();
    const [story, setStory] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [newStoryId, setNewStoryId] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user || story.trim() === '') return;

        setIsSubmitting(true);
        try {
            const moderationResult = await moderateContent(story, t);

            if (!moderationResult.isAppropriate) {
                alert(`${t.moderation.inappropriate_content_alert}\n${t.moderation.blocked_reason} ${moderationResult.reasonLabel}`);
                return;
            }

            if (moderationResult.moderationSkipped) {
                alert(t.moderation.moderation_failed_warning);
            }
            
            let createdStoryId: string | undefined;

            if (IS_PREVIEW_MODE) {
                createdStoryId = `story-${Date.now()}`;
                mockCommunityStories.unshift({
                  id: createdStoryId,
                  authorName: user.isAnonymous ? "Anônimo" : `${user.firstName} ${user.lastName}`,
                  authorPhotoUrl: user.isAnonymous ? undefined : user.photoUrl,
                  authorRole: `${user.primaryRole} - ${user.institution}`,
                  story: story.trim(),
                  date: new Date().toISOString(),
                  authorVerified: !!user.isVerified,
                  status: 'pending',
                });
            } else if (supabase) {
                const { data, error } = await supabase
                    .from('stories')
                    .insert({ author_id: user.id, story: story.trim(), status: 'pending' })
                    .select('id')
                    .single();
                    
                if (error) throw error;
                createdStoryId = data?.id;
            }

            if (createdStoryId) {
                setNewStoryId(createdStoryId);
                onStorySubmit();
                setIsSubmitted(true); // Show confirmation step
            } else {
                 throw new Error("Failed to get new story ID after submission.");
            }

        } catch (error: any) {
            console.error("An unexpected error occurred during story submission:", error);
            alert(error.message || "Ocorreu um erro inesperado ao publicar.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleNotifyAdmin = () => {
        if (!newStoryId) return;
        const subject = t.admin.email_subject;
        const body = `${t.admin.email_body}\n\nLink para aprovar: ${window.location.origin}/#/approve-story/${newStoryId}\nLink para rejeitar: ${window.location.origin}/#/reject-story/${newStoryId}`;
        window.location.href = `mailto:admin@meorienta.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        onClose();
    };


    return (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4" onClick={onClose}>
            <div className="bg-slate-800 rounded-2xl shadow-2xl w-full max-w-lg border border-slate-700 animate-fade-in-up flex flex-col" onClick={(e) => e.stopPropagation()}>
                <div className="p-6 border-b border-slate-700 flex justify-between items-center">
                    <h2 className="text-2xl font-bold text-white">{isSubmitted ? t.admin.email_moderation_title : t.communityStories.modalTitle}</h2>
                    <button onClick={onClose} className="text-slate-400 hover:text-white">
                        <XIcon className="w-6 h-6" />
                    </button>
                </div>
                
                {isSubmitted ? (
                    <div className="p-6 space-y-4 text-center">
                        <p className="text-slate-300">{t.admin.email_moderation_body}</p>
                        <div className="flex flex-col sm:flex-row justify-center gap-4 pt-2">
                             <button onClick={onClose} className="bg-slate-600 hover:bg-slate-500 text-white font-bold py-2 px-4 rounded-lg">
                                {t.admin.email_moderation_close}
                            </button>
                            <button 
                                onClick={handleNotifyAdmin}
                                className="flex items-center justify-center gap-2 bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-2 px-6 rounded-lg"
                            >
                                <PaperAirplaneIcon className="w-5 h-5" />
                                <span>{t.admin.email_moderation_button}</span>
                            </button>
                        </div>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="p-6 space-y-4">
                        <p className="text-slate-300">{t.communityStories.modalDescription}</p>
                        <div>
                            <textarea
                                value={story}
                                onChange={(e) => setStory(e.target.value)}
                                maxLength={MAX_STORY_LENGTH}
                                rows={8}
                                className="w-full bg-slate-900 border border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500 text-white placeholder-slate-500 p-3"
                                placeholder={t.communityStories.modalPlaceholder}
                                required
                            />
                            <p className="text-xs text-slate-500 text-right mt-1">{story.length}/{MAX_STORY_LENGTH}</p>
                        </div>
                        <div className="flex justify-end gap-4">
                            <button type="button" onClick={onClose} className="bg-slate-600 hover:bg-slate-500 text-white font-bold py-2 px-4 rounded-lg">
                                {t.profile.cancel}
                            </button>
                            <button 
                                type="submit" 
                                disabled={isSubmitting}
                                className="bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-2 px-6 rounded-lg disabled:bg-slate-500 disabled:cursor-not-allowed"
                            >
                                {isSubmitting ? t.moderation.checking_content : t.communityStories.publishButton}
                            </button>
                        </div>
                    </form>
                )}
            </div>
             <style>{`
                @keyframes fade-in-up {
                    from { opacity: 0; transform: translateY(20px) scale(0.95); }
                    to { opacity: 1; transform: translateY(0) scale(1); }
                }
                .animate-fade-in-up { animation: fade-in-up 0.3s ease-out forwards; }
            `}</style>
        </div>
    );
};

export default StorySubmissionModal;