import type { CommunityStory } from '../types';

// This acts as an in-memory, mutable "database" for community stories submitted during a session in preview mode.
// The initial stories are now located in `lib/translations.ts` to enable internationalization.
export let mockCommunityStories: CommunityStory[] = [];