

import React, { useState, useRef } from 'react';
import type { User } from '../types';
import { useTranslations } from '../hooks/useTranslations';
import { UserIcon } from './icons/Icons';

interface EditProfileModalProps {
  user: User;
  onClose: () => void;
  onSave: (updatedUser: Partial<User>) => void;
}

const EditProfileModal: React.FC<EditProfileModalProps> = ({ user, onClose, onSave }) => {
    const t = useTranslations();
    const [firstName, setFirstName] = useState(user.firstName);
    const [lastName, setLastName] = useState(user.lastName);
    const [institution, setInstitution] = useState(user.institution);
    const [primaryRole, setPrimaryRole] = useState(user.primaryRole);
    const [photoUrl, setPhotoUrl] = useState<string | null>(user.photoUrl || null);
    const [isAnonymous, setIsAnonymous] = useState(user.isAnonymous || false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setPhotoUrl(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave({ firstName, lastName, institution, primaryRole, photoUrl: photoUrl || undefined, isAnonymous });
    };

    return (
        <div 
            className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4"
            onClick={onClose}
            aria-modal="true"
            role="dialog"
        >
            <div 
                className="bg-slate-800 rounded-2xl shadow-2xl w-full max-w-lg border border-slate-700 animate-fade-in-up flex flex-col"
                style={{ maxHeight: '90vh' }}
                onClick={(e) => e.stopPropagation()}
            >
                <div className="p-6 md:p-8 pb-4 flex-shrink-0">
                    <h2 className="text-2xl font-bold text-white text-center">{t.profile.modalTitle}</h2>
                </div>

                <form onSubmit={handleSubmit} className="flex-grow flex flex-col overflow-hidden">
                    <div className="px-6 md:px-8 space-y-6 overflow-y-auto flex-grow">
                        {/* Profile Picture */}
                        <div>
                            <label className="block text-sm font-medium text-slate-200 mb-2">{t.profile.profilePicture}</label>
                            <div className="flex items-center gap-4">
                                <div className="relative w-20 h-20">
                                    {photoUrl ? (
                                        <img src={photoUrl} alt="Profile preview" className="w-20 h-20 rounded-full object-cover" />
                                    ) : (
                                        <div className="w-20 h-20 bg-slate-700 flex items-center justify-center rounded-full">
                                            <UserIcon className="w-12 h-12 text-slate-500" />
                                        </div>
                                    )}
                                </div>
                                <button
                                    type="button"
                                    onClick={() => fileInputRef.current?.click()}
                                    className="bg-slate-700 hover:bg-slate-600 text-white font-semibold py-2 px-4 rounded-lg text-sm transition-colors"
                                >
                                    {t.profile.uploadPrompt}
                                </button>
                                <input
                                    type="file"
                                    accept="image/png, image/jpeg, image/webp"
                                    ref={fileInputRef}
                                    onChange={handlePhotoChange}
                                    className="hidden"
                                    aria-label="Upload profile picture"
                                />
                            </div>
                        </div>
                    
                        {/* First Name */}
                        <div>
                            <label htmlFor="firstName" className="block text-sm font-medium text-slate-200 mb-2">{t.profile.firstName}</label>
                            <input
                                id="firstName"
                                type="text"
                                value={firstName}
                                onChange={(e) => setFirstName(e.target.value)}
                                className="w-full bg-slate-900 border border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500 text-white placeholder-gray-400 p-3"
                                required
                            />
                        </div>

                        {/* Last Name */}
                        <div>
                            <label htmlFor="lastName" className="block text-sm font-medium text-slate-200 mb-2">{t.profile.lastName}</label>
                            <input
                                id="lastName"
                                type="text"
                                value={lastName}
                                onChange={(e) => setLastName(e.target.value)}
                                className="w-full bg-slate-900 border border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500 text-white placeholder-gray-400 p-3"
                                required
                            />
                        </div>

                        {/* Institution */}
                        <div>
                            <label htmlFor="institution" className="block text-sm font-medium text-slate-200 mb-2">{t.profile.institution}</label>
                            <input
                                id="institution"
                                type="text"
                                value={institution}
                                onChange={(e) => setInstitution(e.target.value)}
                                className="w-full bg-slate-900 border border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500 text-white placeholder-gray-400 p-3"
                                required
                            />
                        </div>
                        
                        {/* Course or Profession */}
                        <div>
                            <label htmlFor="academicLevel" className="block text-sm font-medium text-slate-200 mb-2">{t.profile.academicLevel}</label>
                            <input
                                id="academicLevel"
                                type="text"
                                value={primaryRole}
                                onChange={(e) => setPrimaryRole(e.target.value)}
                                placeholder={t.register.degreePlaceholder} // Reusing placeholder from original register
                                className="w-full bg-slate-900 border border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500 text-white p-3"
                                // primaryRole is not required here, as it's optional post-registration
                            />
                        </div>

                        {/* Anonymous Toggle */}
                        <div>
                            <div className="flex items-center gap-3">
                                <input
                                    id="isAnonymous"
                                    type="checkbox"
                                    checked={isAnonymous}
                                    onChange={(e) => setIsAnonymous(e.target.checked)}
                                    className="form-checkbox h-5 w-5 bg-slate-700 text-yellow-500 rounded focus:ring-yellow-500 border-slate-600"
                                />
                                <label htmlFor="isAnonymous" className="text-sm font-medium text-slate-200 cursor-pointer">
                                    {t.profile.makeProfileAnonymous}
                                </label>
                            </div>
                            <p className="text-xs text-slate-400 mt-1 pl-8">{t.profile.anonymousExplanation}</p>
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex justify-end gap-4 p-6 md:p-8 pt-4 border-t border-slate-700 flex-shrink-0">
                        <button
                            type="button"
                            onClick={onClose}
                            className="bg-slate-600 hover:bg-slate-500 text-white font-bold py-2 px-4 rounded-lg transition-colors"
                        >
                            {t.profile.cancel}
                        </button>
                        <button
                            type="submit"
                            className="bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-2 px-6 rounded-lg transition-colors"
                        >
                            {t.profile.saveChanges}
                        </button>
                    </div>
                </form>
            </div>
            <style>{`
                @keyframes fade-in-up {
                    from {
                        opacity: 0;
                        transform: translateY(20px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }
                .animate-fade-in-up {
                    animation: fade-in-up 0.3s ease-out forwards;
                }
            `}</style>
        </div>
    );
};

export default EditProfileModal;