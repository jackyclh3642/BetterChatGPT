import { StoreSlice } from './store';
import { PromptProfile } from '@type/prompt';
import defaultPrompts from '@constants/prompt';

export const DEFAULT_PROMPT_PROFILE_ID = 'default';
export const DEFAULT_PROMPT_PROFILE_NAME = 'Default';

export const createDefaultPromptProfiles = (): PromptProfile[] => [
  {
    id: DEFAULT_PROMPT_PROFILE_ID,
    name: DEFAULT_PROMPT_PROFILE_NAME,
    prompts: defaultPrompts,
  },
];

export interface PromptSlice {
  promptProfiles: PromptProfile[];
  activePromptProfileId: string;
  setPromptProfiles: (promptProfiles: PromptProfile[]) => void;
  setActivePromptProfileId: (activePromptProfileId: string) => void;
}

export const createPromptSlice: StoreSlice<PromptSlice> = (set, get) => ({
  promptProfiles: createDefaultPromptProfiles(),
  activePromptProfileId: DEFAULT_PROMPT_PROFILE_ID,
  setPromptProfiles: (promptProfiles: PromptProfile[]) => {
    set((prev: PromptSlice) => ({
      ...prev,
      promptProfiles: promptProfiles,
    }));
  },
  setActivePromptProfileId: (activePromptProfileId: string) => {
    set((prev: PromptSlice) => ({
      ...prev,
      activePromptProfileId: activePromptProfileId,
    }));
  },
});
