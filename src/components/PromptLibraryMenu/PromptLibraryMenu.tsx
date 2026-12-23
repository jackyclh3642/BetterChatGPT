import React, { useEffect, useRef, useState } from 'react';
import useStore from '@store/store';
import { useTranslation } from 'react-i18next';

import PopupModal from '@components/PopupModal';
import { PromptProfile } from '@type/prompt';
import PlusIcon from '@icon/PlusIcon';
import CrossIcon from '@icon/CrossIcon';
import { v4 as uuidv4 } from 'uuid';
import ImportPrompt from './ImportPrompt';
import ExportPrompt from './ExportPrompt';

const cloneProfiles = (profiles: PromptProfile[]): PromptProfile[] =>
  JSON.parse(JSON.stringify(profiles));

const PromptLibraryMenu = () => {
  const { t } = useTranslation();
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  return (
    <div>
      <button
        className='btn btn-neutral'
        onClick={() => setIsModalOpen(true)}
        aria-label={t('promptLibrary') as string}
      >
        {t('promptLibrary')}
      </button>
      {isModalOpen && (
        <PromptLibraryMenuPopUp setIsModalOpen={setIsModalOpen} />
      )}
    </div>
  );
};

const PromptLibraryMenuPopUp = ({
  setIsModalOpen,
}: {
  setIsModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
}) => {
  const { t } = useTranslation();

  const setPromptProfiles = useStore((state) => state.setPromptProfiles);
  const setActivePromptProfileId = useStore(
    (state) => state.setActivePromptProfileId
  );
  const promptProfiles = useStore((state) => state.promptProfiles);
  const activePromptProfileId = useStore(
    (state) => state.activePromptProfileId
  );

  const [_promptProfiles, _setPromptProfiles] = useState<PromptProfile[]>(
    cloneProfiles(promptProfiles)
  );
  const [_activeProfileId, _setActiveProfileId] = useState<string>(
    activePromptProfileId
  );
  const container = useRef<HTMLDivElement>(null);

  const activeProfile =
    _promptProfiles.find((profile) => profile.id === _activeProfileId) ??
    _promptProfiles[0];

  const updateActiveProfile = (
    updater: (profile: PromptProfile) => PromptProfile
  ) => {
    if (!activeProfile) return;
    _setPromptProfiles((prev) =>
      prev.map((profile) =>
        profile.id === activeProfile.id ? updater(profile) : profile
      )
    );
  };

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    e.target.style.height = 'auto';
    e.target.style.height = `${e.target.scrollHeight}px`;
    e.target.style.maxHeight = `${e.target.scrollHeight}px`;
  };

  const handleApply = () => {
    if (!activeProfile) return;
    setPromptProfiles(_promptProfiles);
    setActivePromptProfileId(activeProfile.id);
  };

  const handleSave = () => {
    handleApply();
    setIsModalOpen(false);
  };

  const addProfile = () => {
    const profile: PromptProfile = {
      id: uuidv4(),
      name: t('newProfile') as string,
      prompts: [],
    };
    _setPromptProfiles((prev) => [...prev, profile]);
    _setActiveProfileId(profile.id);
  };

  const duplicateProfile = () => {
    if (!activeProfile) return;
    const profile: PromptProfile = {
      id: uuidv4(),
      name: `${activeProfile.name || t('defaultProfile')} (copy)`,
      prompts: activeProfile.prompts.map((prompt) => ({
        ...prompt,
        id: uuidv4(),
      })),
    };
    _setPromptProfiles((prev) => [...prev, profile]);
    _setActiveProfileId(profile.id);
  };

  const deleteProfile = () => {
    if (!activeProfile || _promptProfiles.length <= 1) return;
    const remaining = _promptProfiles.filter(
      (profile) => profile.id !== activeProfile.id
    );
    _setPromptProfiles(remaining);
    _setActiveProfileId(remaining[0].id);
  };

  const addPrompt = () => {
    updateActiveProfile((profile) => ({
      ...profile,
      prompts: [
        ...profile.prompts,
        {
          id: uuidv4(),
          name: '',
          prompt: '',
        },
      ],
    }));
  };

  const deletePrompt = (index: number) => {
    updateActiveProfile((profile) => ({
      ...profile,
      prompts: profile.prompts.filter((_, i) => i !== index),
    }));
  };

  const clearPrompts = () => {
    updateActiveProfile((profile) => ({ ...profile, prompts: [] }));
  };

  const handleOnFocus = (e: React.FocusEvent<HTMLTextAreaElement, Element>) => {
    e.target.style.height = 'auto';
    e.target.style.height = `${e.target.scrollHeight}px`;
    e.target.style.maxHeight = `${e.target.scrollHeight}px`;
  };

  useEffect(() => {
    _setPromptProfiles(cloneProfiles(promptProfiles));
    _setActiveProfileId(activePromptProfileId);
  }, [promptProfiles, activePromptProfileId]);

  if (!activeProfile) return null;

  return (
    <PopupModal
      title={t('promptLibrary') as string}
      setIsModalOpen={setIsModalOpen}
      handleConfirm={handleSave}
      handleApply={handleApply}
      fullWidth={true}
    >
      <div className='p-6 border-b border-gray-200 dark:border-gray-600 w-[95vw] md:w-[90vw] lg:w-[80vw] max-w-5xl text-sm text-gray-900 dark:text-gray-300'>
        <div className='border px-4 py-2 rounded border-gray-200 dark:border-gray-600'>
          <div className='flex flex-wrap items-end gap-2'>
            <div className='flex-1 min-w-[200px]'>
              <label className='block mb-2 text-sm font-medium text-gray-900 dark:text-gray-300'>
                {t('promptProfile')}
              </label>
              <select
                className='w-full rounded-md border border-gray-300 bg-gray-50 p-2 text-gray-800 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300'
                value={activeProfile.id}
                onChange={(e) => _setActiveProfileId(e.target.value)}
              >
                {_promptProfiles.map((profile) => (
                  <option key={profile.id} value={profile.id}>
                    {profile.name || t('defaultProfile')}
                  </option>
                ))}
              </select>
            </div>
            <div className='flex-1 min-w-[200px]'>
              <label className='block mb-2 text-sm font-medium text-gray-900 dark:text-gray-300'>
                {t('profileName')}
              </label>
              <input
                className='w-full rounded-md border border-gray-300 bg-gray-50 p-2 text-gray-800 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300'
                value={activeProfile.name}
                onChange={(e) =>
                  updateActiveProfile((profile) => ({
                    ...profile,
                    name: e.target.value,
                  }))
                }
              />
            </div>
          </div>
          <div className='flex flex-wrap gap-2 mt-3'>
            <button className='btn btn-small btn-neutral' onClick={addProfile}>
              {t('newProfile')}
            </button>
            <button
              className='btn btn-small btn-neutral'
              onClick={duplicateProfile}
            >
              {t('duplicateProfile')}
            </button>
            <button
              className='btn btn-small btn-neutral'
              onClick={deleteProfile}
              disabled={_promptProfiles.length <= 1}
            >
              {t('deleteProfile')}
            </button>
          </div>
          <ImportPrompt
            profiles={_promptProfiles}
            activeProfileId={activeProfile.id}
            onChange={_setPromptProfiles}
          />
          <ExportPrompt profiles={_promptProfiles} />
        </div>
        <div className='flex flex-col p-2 max-w-full' ref={container}>
          <div className='flex font-bold border-b border-gray-500/50 mb-1 p-1'>
            <div className='sm:w-1/4 max-sm:flex-1'>{t('name')}</div>
            <div className='flex-1'>{t('prompt')}</div>
          </div>
          {activeProfile.prompts.map((prompt, index) => (
            <div
              key={prompt.id}
              className='flex items-center border-b border-gray-500/50 mb-1 p-1'
            >
              <div className='sm:w-1/4 max-sm:flex-1'>
                <textarea
                  className='m-0 resize-none rounded-lg bg-transparent overflow-y-hidden leading-7 p-1 focus:ring-1 focus:ring-blue w-full max-h-10 transition-all'
                  onFocus={handleOnFocus}
                  onChange={(e) =>
                    updateActiveProfile((profile) => {
                      const newPrompts = [...profile.prompts];
                      newPrompts[index] = {
                        ...newPrompts[index],
                        name: e.target.value,
                      };
                      return { ...profile, prompts: newPrompts };
                    })
                  }
                  onInput={handleInput}
                  value={prompt.name}
                  rows={1}
                ></textarea>
              </div>
              <div className='flex-1'>
                <textarea
                  className='m-0 resize-none rounded-lg bg-transparent overflow-y-hidden leading-7 p-1 focus:ring-1 focus:ring-blue w-full max-h-10 transition-all'
                  onFocus={handleOnFocus}
                  onChange={(e) =>
                    updateActiveProfile((profile) => {
                      const newPrompts = [...profile.prompts];
                      newPrompts[index] = {
                        ...newPrompts[index],
                        prompt: e.target.value,
                      };
                      return { ...profile, prompts: newPrompts };
                    })
                  }
                  onInput={handleInput}
                  value={prompt.prompt}
                  rows={1}
                ></textarea>
              </div>
              <div
                className='cursor-pointer'
                onClick={() => deletePrompt(index)}
              >
                <CrossIcon />
              </div>
            </div>
          ))}
        </div>
        <div className='flex justify-center cursor-pointer' onClick={addPrompt}>
          <PlusIcon />
        </div>
        <div className='flex justify-center mt-2'>
          <div
            className='btn btn-neutral cursor-pointer text-xs'
            onClick={clearPrompts}
          >
            {t('clearPrompts')}
          </div>
        </div>
        <div className='mt-6 px-2'>
          {t('morePrompts')}
          <a
            href='https://github.com/f/awesome-chatgpt-prompts'
            target='_blank'
            className='link'
          >
            awesome-chatgpt-prompts
          </a>
        </div>
      </div>
    </PopupModal>
  );
};

export default PromptLibraryMenu;
