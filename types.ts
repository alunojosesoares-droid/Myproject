import type { User } from './User';

export type Language = 'pt' | 'en' | 'es';

export type { User };

/**
 * @deprecated com a integração do Supabase.
 * Representa o objeto do usuário como armazenado no banco de dados (localStorage),
 * incluindo informações sensíveis como a senha.
 */
export type UserRecord = User & {
  password?: string;
};

export interface Review {
  id: string;
  author: string;
  authorPhotoUrl?: string;
  date: string;
  comment?: string; // O comentário agora é opcional
  ratings: {
    humanRelations: number;
    conflictManagement: number;
    commitment: number;
    ethics: number;
    domainKnowledge: number;
    guidanceCapacity: number;
    labManagement: number;
  };
  overallRating: number;
  authorRole: string;
  authorInstitution: string;
  isAnonymous: boolean;
  authorVerified: boolean;
  status?: 'visible' | 'reported';
}

export interface Advisor {
  id?: string; // ID do Supabase
  orcid: string;
  name:string;
  institution: string;
  area: string;
  reviews: Review[];
  views?: number;
}

export interface CommunityStory {
  id: string;
  authorName: string;
  authorPhotoUrl?: string;
  authorRole: string;
  story: string;
  date: string; // formato de string ISO
  authorVerified: boolean;
  status?: 'visible' | 'reported' | 'pending' | 'rejected';
}

export interface Testimonial {
  id: string;
  quote: string;
  rating: number;
  status: 'visible' | 'reported';
  created_at: string;
  author_id: string;
  // As informações abaixo virão do join com a tabela 'profiles'
  author_name: string;
  author_role: string;
  is_anonymous: boolean;
}