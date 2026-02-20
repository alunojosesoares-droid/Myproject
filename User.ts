export interface User {
  id: string; // Supabase auth user ID
  firstName: string;
  lastName: string;
  email: string;
  institution: string;
  primaryRole: string;
  photoUrl?: string;
  isAnonymous?: boolean;
  isVerified: boolean;
}