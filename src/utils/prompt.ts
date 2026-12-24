import { Prompt, PromptProfile } from '@type/prompt';
import { getToday } from './date';
import { v4 as uuidv4 } from 'uuid';

import Papa from 'papaparse';

export const getActivePrompts = (
  profiles: PromptProfile[],
  activeProfileId: string
): Prompt[] => {
  const profile =
    profiles.find((profile) => profile.id === activeProfileId) ?? profiles[0];
  return profile?.prompts ?? [];
};

/**
 * Returns the prompt name if `content` consists solely of a single mustache
 * reference (e.g. `{{ my prompt }}`), otherwise null.
 */
export const getMustachePromptName = (content: string): string | null => {
  const match = content.trim().match(/^\{\{\s*(.+?)\s*\}\}$/);
  return match ? match[1] : null;
};

export const importPromptsIntoProfiles = (
  profiles: PromptProfile[],
  activeProfileId: string,
  csvString: string
): PromptProfile[] => {
  const results = Papa.parse(csvString, {
    header: true,
    delimiter: ',',
    newline: '\n',
    skipEmptyLines: true,
  });
  const fields = (results.meta.fields ?? []).map((field) =>
    field.trim().toLowerCase()
  );
  const hasNamedColumns =
    fields.includes('name') && fields.includes('prompt');
  const hasProfileColumn = fields.includes('profile');

  const getValue = (row: Record<string, string>, key: string) => {
    const actualKey = Object.keys(row).find(
      (column) => column.trim().toLowerCase() === key
    );
    return actualKey ? row[actualKey] : '';
  };

  const updatedProfiles = profiles.map((profile) => ({
    ...profile,
    prompts: [...profile.prompts],
  }));
  if (updatedProfiles.length === 0) {
    updatedProfiles.push({ id: uuidv4(), name: 'Default', prompts: [] });
  }

  const findOrCreateProfile = (name: string) => {
    let profile = updatedProfiles.find(
      (profile) => profile.name.trim().toLowerCase() === name.trim().toLowerCase()
    );
    if (!profile) {
      profile = { id: uuidv4(), name, prompts: [] };
      updatedProfiles.push(profile);
    }
    return profile;
  };

  (results.data as Record<string, string>[]).forEach((row) => {
    let profileName: string | undefined;
    let name: string;
    let prompt: string;

    if (hasNamedColumns || hasProfileColumn) {
      profileName = hasProfileColumn
        ? getValue(row, 'profile').trim() || undefined
        : undefined;
      name = getValue(row, 'name');
      prompt = getValue(row, 'prompt');
    } else {
      const columns = Object.values(row);
      name = columns[0] ?? '';
      prompt = columns[1] ?? '';
    }

    const profile = profileName
      ? findOrCreateProfile(profileName)
      : updatedProfiles.find((profile) => profile.id === activeProfileId) ??
        updatedProfiles[0];

    profile.prompts.push({
      id: uuidv4(),
      name,
      prompt,
    });
  });

  return updatedProfiles;
};

export const exportPrompts = (profiles: PromptProfile[]) => {
  const rows = profiles.flatMap((profile) =>
    profile.prompts.map((prompt) => ({
      profile: profile.name,
      name: prompt.name,
      prompt: prompt.prompt,
    }))
  );
  const csvString = Papa.unparse(rows, { quotes: true });

  const blob = new Blob([csvString], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${getToday()}.csv`;
  link.click();
  link.remove();
};
