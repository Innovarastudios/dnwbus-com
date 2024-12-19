import React from 'react';
import {
  AutoSaveIndicator as AutoSaveIndicatorCore,
  useTranslate,
  type AutoSaveIndicatorProps,
} from '@refinedev/core';
import {
  TbCircleCheck,
  TbDots,
  TbExclamationCircle,
  TbRefresh,
} from 'react-icons/tb';
import { Text } from '@mantine/core';

export const AutoSaveIndicator: React.FC<AutoSaveIndicatorProps> = ({
  status,
  elements: {
    success = (
      <Message
        translationKey="autoSave.success"
        defaultMessage="saved"
        icon={<TbCircleCheck size="18px" />}
      />
    ),
    error = (
      <Message
        translationKey="autoSave.error"
        defaultMessage="auto save failure"
        icon={<TbExclamationCircle size="18px" />}
      />
    ),
    loading = (
      <Message
        translationKey="autoSave.loading"
        defaultMessage="saving..."
        icon={<TbRefresh size="18px" />}
      />
    ),
    idle = (
      <Message
        translationKey="autoSave.idle"
        defaultMessage="waiting for changes"
        icon={<TbDots size="18px" />}
      />
    ),
  } = {},
}) => {
  return (
    <AutoSaveIndicatorCore
      status={status}
      elements={{
        success,
        error,
        loading,
        idle,
      }}
    />
  );
};

const Message = ({
  translationKey,
  defaultMessage,
  icon,
}: {
  translationKey: string;
  defaultMessage: string;
  icon: React.ReactNode;
}) => {
  const translate = useTranslate();

  return (
    <Text size="sm" display="flex" ta="center" mr="2" c="gray">
      {translate(translationKey, defaultMessage)}
      <span style={{ position: 'relative', top: '3px', marginLeft: '3px' }}>
        {icon}
      </span>
    </Text>
  );
};
