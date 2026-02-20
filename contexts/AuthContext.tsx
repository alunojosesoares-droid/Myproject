import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import type { User, UserRecord } from '../types';
import { supabase } from '../lib/supabaseClient';
import type { AuthChangeEvent, Session } from '@supabase/supabase-js';
import { IS_PREVIEW_MODE } from '../config';
import { getMockUsers, updateMockUser } from '../data/users';

interface AuthContextType {
  user: User | null;
  login: (email: string, pass: string) => Promise<void>;
  logout: () => void;
  updateUser: (updatedData: Partial<User>) => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);
const PREVIEW_SESSION_KEY = 'meorienta-preview-session';

// Helper function to convert base64 to a file for uploading
async function base64ToFile(base64: string, filename: string): Promise<File> {
    const res = await fetch(base64);
    const blob = await res.blob();
    return new File([blob], filename, { type: blob.type });
}

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // --- Preview Mode Logic ---
  const previewLogin = (email: string, pass: string): Promise<void> => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const foundUser = getMockUsers().find(u => u.email === email && u.password === pass);
        if (foundUser) {
          try {
            sessionStorage.setItem(PREVIEW_SESSION_KEY, JSON.stringify(foundUser));
            setUser(foundUser);
            resolve();
          } catch (e) {
            console.error("Failed to save preview session:", e);
            reject(new Error("Could not save session."));
          }
        } else {
          reject(new Error("Invalid credentials"));
        }
      }, 500);
    });
  };

  const previewLogout = () => {
    try {
      sessionStorage.removeItem(PREVIEW_SESSION_KEY);
    } catch (e) {
      console.error("Failed to remove preview session:", e);
    }
    setUser(null);
  };
  
  const previewUpdateUser = (updatedData: Partial<User>) => {
    if (user) {
      const users = getMockUsers();
      const currentUserRecord = users.find(u => u.id === user.id);
      if (currentUserRecord) {
        const updatedUserRecord = { ...currentUserRecord, ...updatedData };
        updateMockUser(updatedUserRecord as UserRecord);
        try {
          sessionStorage.setItem(PREVIEW_SESSION_KEY, JSON.stringify(updatedUserRecord));
        } catch (e) {
            console.error("Failed to update preview session:", e);
        }
        setUser(updatedUserRecord);
      }
    }
  };

  // --- Supabase (Live Mode) & Session Persistence Logic ---
  useEffect(() => {
    if (IS_PREVIEW_MODE) {
        try {
            const sessionUserJson = sessionStorage.getItem(PREVIEW_SESSION_KEY);
            if (sessionUserJson) {
                const sessionUser = JSON.parse(sessionUserJson);
                if (sessionUser && sessionUser.id && sessionUser.email) {
                    setUser(sessionUser);
                }
            }
        } catch (e) {
            console.error("Failed to parse preview session user:", e);
            sessionStorage.removeItem(PREVIEW_SESSION_KEY);
        }
        setLoading(false);
        return;
    }
    
    if (!supabase) {
      setLoading(false);
      return;
    }

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event: AuthChangeEvent, session: Session | null) => {
        if (session?.user) {
          // Check if profile exists, if not, it means it's a new sign-up
          // or a profile that wasn't correctly created/fetched.
          // Get profile data and also user_metadata from auth.user
          const { data: profile, error } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', session.user.id)
            .single();

          const isAuthVerified = true; // User is considered verified upon login

          let currentFirstName = session.user.user_metadata?.first_name || '';
          let currentLastName = session.user.user_metadata?.last_name || '';
          let currentInstitution = session.user.user_metadata?.institution || '';
          let currentPrimaryRole = session.user.user_metadata?.primary_role || '';
          let currentPhotoUrl = session.user.user_metadata?.photo_url || '';
          let currentIsAnonymous = session.user.user_metadata?.is_anonymous || false;

          if (profile) {
            // Prefer data from 'profiles' table if it exists
            currentFirstName = profile.first_name || currentFirstName;
            currentLastName = profile.last_name || currentLastName;
            currentInstitution = profile.institution || currentInstitution;
            currentPrimaryRole = profile.primary_role || currentPrimaryRole;
            currentPhotoUrl = profile.photo_url || currentPhotoUrl;
            currentIsAnonymous = profile.is_anonymous || currentIsAnonymous;

            // If the profile in the DB is not marked as verified, sync it.
            if (!profile.is_verified) {
                const { data: updatedProfile, error: updateError } = await supabase
                    .from('profiles')
                    .update({ is_verified: true })
                    .eq('id', session.user.id)
                    .select()
                    .single();
                
                if (updateError) {
                    console.error("Erro ao sincronizar o status de verificação:", updateError);
                } else {
                    currentFirstName = updatedProfile.first_name;
                    currentLastName = updatedProfile.last_name;
                    currentInstitution = updatedProfile.institution;
                    currentPrimaryRole = updatedProfile.primary_role;
                    currentPhotoUrl = updatedProfile.photo_url;
                    currentIsAnonymous = updatedProfile.is_anonymous;
                }
            }
          } else if (session.user.user_metadata?.first_name && session.user.user_metadata?.institution) {
            // If no profile in 'profiles' table but metadata from auth.user exists, create a profile entry
            const { data: newProfile, error: insertError } = await supabase
                .from('profiles')
                .insert({
                    id: session.user.id,
                    first_name: currentFirstName,
                    last_name: currentLastName,
                    institution: currentInstitution,
                    primary_role: currentPrimaryRole,
                    photo_url: currentPhotoUrl,
                    is_anonymous: currentIsAnonymous,
                    is_verified: isAuthVerified,
                })
                .select()
                .single();
            if (insertError) {
                console.error("Erro ao criar perfil durante onAuthStateChange:", insertError);
            } else if (newProfile) {
                currentFirstName = newProfile.first_name;
                currentLastName = newProfile.last_name;
                currentInstitution = newProfile.institution;
                currentPrimaryRole = newProfile.primary_role;
                currentPhotoUrl = newProfile.photo_url;
                currentIsAnonymous = newProfile.is_anonymous;
            }
          }

          setUser({
            id: session.user.id,
            firstName: currentFirstName,
            lastName: currentLastName,
            email: session.user.email!,
            institution: currentInstitution,
            primaryRole: currentPrimaryRole,
            photoUrl: currentPhotoUrl || undefined,
            isAnonymous: currentIsAnonymous,
            isVerified: isAuthVerified,
          });
        } else {
          setUser(null);
        }
        setLoading(false);
      }
    );

    return () => {
      subscription?.unsubscribe();
    };
  }, []);

  const supabaseLogin = async (email: string, pass: string): Promise<void> => {
    if (!supabase) throw new Error("Supabase client not available.");
    const { error } = await supabase.auth.signInWithPassword({
        email,
        password: pass,
    });
    if (error) {
        throw error;
    }
  };
  
  const supabaseLogout = async () => {
    if (supabase) {
        await supabase.auth.signOut();
    }
    setUser(null);
  };
  
  const supabaseUpdateUser = async (updatedData: Partial<User>) => {
    if (user && supabase) {
        let photo_url_to_save = updatedData.photoUrl;

        // Check if a new photo was uploaded (it will be a base64 string)
        if (photo_url_to_save && photo_url_to_save.startsWith('data:image/')) {
            try {
                const file = await base64ToFile(photo_url_to_save, `avatar_${user.id}_${Date.now()}`);
                const filePath = `${user.id}/${file.name}`;
                
                const { error: uploadError } = await supabase.storage
                    .from('avatars') // Assumes a bucket named 'avatars'
                    .upload(filePath, file, { upsert: true });

                if (uploadError) {
                    throw uploadError;
                }

                const { data } = supabase.storage
                    .from('avatars')
                    .getPublicUrl(filePath);
                
                photo_url_to_save = data.publicUrl;

            } catch(e) {
                console.error('Error uploading avatar:', e);
                // Revert to old URL if upload fails, or set to undefined
                photo_url_to_save = user.photoUrl; 
            }
        }

        const profileDataToUpsert = {
            id: user.id, // Must include the primary key for upsert
            first_name: updatedData.firstName || user.firstName,
            last_name: updatedData.lastName || user.lastName,
            institution: updatedData.institution || user.institution,
            primary_role: updatedData.primaryRole || user.primaryRole,
            photo_url: photo_url_to_save,
            is_anonymous: updatedData.isAnonymous,
            is_verified: true, // Always ensure verified status is set
        };

        const { data: upsertedProfile, error } = await supabase
            .from('profiles')
            .upsert(profileDataToUpsert)
            .select()
            .single();
        
        if (error) {
            console.error("Error upserting profile:", error);
        } else if (upsertedProfile) {
            // Update the local user state with the definitive data from the DB
            setUser({
                id: upsertedProfile.id,
                firstName: upsertedProfile.first_name,
                lastName: upsertedProfile.last_name,
                email: user.email, // email is not in profiles table
                institution: upsertedProfile.institution,
                primaryRole: upsertedProfile.primary_role,
                photoUrl: upsertedProfile.photo_url,
                isAnonymous: upsertedProfile.is_anonymous,
                isVerified: upsertedProfile.is_verified,
            });
        }
    }
  };

  const contextValue: AuthContextType = {
      user,
      login: IS_PREVIEW_MODE ? previewLogin : supabaseLogin,
      logout: IS_PREVIEW_MODE ? previewLogout : supabaseLogout,
      updateUser: IS_PREVIEW_MODE ? previewUpdateUser : supabaseUpdateUser,
      loading,
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};