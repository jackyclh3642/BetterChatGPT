import React from 'react';

import DownArrow from '@icon/DownArrow';

import BaseButton from './BaseButton';

const NextDeepestChainButton = ({
  onClick,
  canJump,
}: {
  onClick: React.MouseEventHandler<HTMLButtonElement>;
  canJump: boolean;
}) => {
  return (
    <BaseButton
      icon={canJump ? <DownArrow className='m-0' /> : <></>}
      buttonProps={{ 'aria-label': 'jump to next deepest chain' }}
      onClick={onClick}
    />
  );
};

export default NextDeepestChainButton;
