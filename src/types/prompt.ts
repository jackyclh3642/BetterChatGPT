export interface Prompt {
  id: string;
  name: string;
  prompt: string;
}

export interface PromptProfile {
  id: string;
  name: string;
  prompts: Prompt[];
}
