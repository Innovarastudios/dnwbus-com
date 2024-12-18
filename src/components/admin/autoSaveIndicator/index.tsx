import React from 'react';
import {
  AutoSaveIndicator as AutoSaveIndicatorCore,
  useTranslate,
  type AutoSaveIndicatorProps,
} from '@refinedev/core';
import {
  IconCircleCheck,
  IconDots,
  IconExclamationCircle,
  IconRefresh,
} from '@tabler/icons-react';
import { Text } from '@mantine/core';

export const AutoSaveIndicator: React.FC<AutoSaveIndicatorProps> = ({
  status,
  elements: {
    success = (
      <Message
        translationKey="autoSave.success"
        defaultMessage="saved"
        icon={<IconCircleCheck size="18px" />}
      />
    ),
    error = (
      <Message
        translationKey="autoSave.error"
        defaultMessage="auto save failure"
        icon={<IconExclamationCircle size="18px" />}
      />
    ),
    loading = (
      <Message
        translationKey="autoSave.loading"
        defaultMessage="saving..."
        icon={<IconRefresh size="18px" />}
      />
    ),
    idle = (
      <Message
        translationKey="autoSave.idle"
        defaultMessage="waiting for changes"
        icon={<IconDots size="18px" />}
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
