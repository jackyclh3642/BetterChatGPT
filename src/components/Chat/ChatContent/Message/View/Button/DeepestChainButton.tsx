import React from 'react';

import DoubleRightChevronArrow from '@icon/DoubleRightChevronArrow';

import BaseButton from './BaseButton';

const DeepestChainButton = ({
  onClick,
  canJump,
}: {
  onClick: React.MouseEventHandler<HTMLButtonElement>;
  canJump: boolean;
}) => {
  return (
    <BaseButton
      icon={canJump ? <DoubleRightChevronArrow className='rotate-90' /> : <></>}
      buttonProps={{ 'aria-label': 'jump to deepest chain' }}
      onClick={onClick}
    />
  );
};

export default DeepestChainButton;
