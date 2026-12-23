import React from 'react';
import { useTranslation } from 'react-i18next';
import { PromptProfile } from '@type/prompt';
import { exportPrompts } from '@utils/prompt';

const ExportPrompt = ({ profiles }: { profiles: PromptProfile[] }) => {
  const { t } = useTranslation();

  return (
    <div className='mt-4'>
      <div className='block mb-2 text-sm font-medium text-gray-900 dark:text-gray-300'>
        {t('export')} (CSV)
      </div>
      <button
        className='btn btn-small btn-primary'
        onClick={() => {
          exportPrompts(profiles);
        }}
        aria-label={t('export') as string}
      >
        {t('export')}
      </button>
    </div>
  );
};

export default ExportPrompt;
