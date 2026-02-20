import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslations } from '../hooks/useTranslations';
import { CheckCircleIcon, WarningIcon } from '../components/icons/Icons';
import { supabase } from '../lib/supabaseClient';
import { IS_PREVIEW_MODE } from '../config';
import { mockCommunityStories } from '../data/stories';

const ApproveStoryPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const t = useTranslations();
    const [message, setMessage] = useState('');

    useEffect(() => {
        const approveStory = async () => {
            if (!id) {
                setMessage(t.admin.story_not_found);
                return;
            }

            if (IS_PREVIEW_MODE) {
                const storyIndex = mockCommunityStories.findIndex(s => s.id === id && s.status === 'pending');
                if (storyIndex > -1) {
                    mockCommunityStories[storyIndex].status = 'visible';
                    setMessage(t.admin.approve_page_success);
                } else {
                    setMessage(t.admin.story_not_found);
                }
                return;
            }
            
            if (supabase) {
                const { data, error } = await supabase
                    .from('stories')
                    .update({ status: 'visible' })
                    .eq('id', id)
                    .eq('status', 'pending')
                    .select();

                if (error) {
                    setMessage(error.message);
                } else if (data && data.length > 0) {
                    setMessage(t.admin.approve_page_success);
                } else {
                    setMessage(t.admin.story_not_found);
                }
            }
        };
        approveStory();
    }, [id, t]);

    const isSuccess = message === t.admin.approve_page_success;

    return (
        <div className="min-h-screen bg-gradient-to-br from-brand-blue-dark via-slate-900 to-slate-900 text-white flex items-center justify-center p-4">
            <div className="max-w-md w-full bg-slate-800 rounded-2xl shadow-lg p-8 text-center border border-slate-700">
                {isSuccess ? (
                    <CheckCircleIcon className="w-16 h-16 text-green-400 mx-auto mb-4" />
                ) : (
                    <WarningIcon className="w-16 h-16 text-yellow-400 mx-auto mb-4" />
                )}
                <h1 className="text-2xl font-bold font-serif mb-4">{t.admin.approve_page_title}</h1>
                <p className="text-slate-300">{message}</p>
                <Link to="/" className="mt-6 inline-block bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-2 px-6 rounded-lg transition-colors">
                    {t.profile.backToHome}
                </Link>
            </div>
        </div>
    );
};

export default ApproveStoryPage;