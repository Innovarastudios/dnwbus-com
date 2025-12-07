import React, { useEffect, useState } from 'react';
import {
  useGo,
  useNavigation,
  useResource,
  useRouterType,
  useTranslate,
} from '@refinedev/core';
import type { RefineErrorPageProps } from '@refinedev/ui-types';
import { TbInfoCircle } from 'react-icons/tb';
import {
  ActionIcon,
  Button,
  Flex,
  Group,
  Space,
  Text,
  Tooltip,
} from '@mantine/core';
import { DnwTitle } from '@/components/DnwTitle';

export const ErrorComponent: React.FC<RefineErrorPageProps> = () => {
  const [errorMessage, setErrorMessage] = useState<string>();
  const translate = useTranslate();
  const { push } = useNavigation();
  const go = useGo();
  const routerType = useRouterType();

  const { resource, action } = useResource();

  useEffect(() => {
    if (resource && action) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setErrorMessage(
        translate(
          'pages.error.info',
          {
            action,
            resource: resource?.name,
          },
          `You may have forgotten to add the "${action}" component to "${resource?.name}" resource.`,
        ),
      );
    }
  }, [resource, action, translate]);

  return (
    <Flex
      direction="column"
      justify="center"
      align="center"
      ta="center"
      style={{
        boxSizing: 'border-box',
        minHeight: 'calc(100vh - 150px)',
      }}
    >
      <DnwTitle
        fz={{ base: 220, sm: 120 }}
        style={(theme) => ({
          textAlign: 'center',
          fontWeight: 900,
          lineHeight: 1,
          color: theme.colors.gray[2],
        })}
      >
        404
      </DnwTitle>
      <Group gap={4} align="center" justify="center">
        <Text c="dimmed" size="lg" ta="center" style={{ maxWidth: 500 }}>
          {translate(
            'pages.error.404',
            'Sorry, the page you visited does not exist.',
          )}
        </Text>
        {errorMessage && (
          <Tooltip openDelay={0} label={errorMessage}>
            <ActionIcon data-testid="error-component-tooltip">
              <TbInfoCircle />
            </ActionIcon>
          </Tooltip>
        )}
      </Group>
      <Space h="md" />
      <Button
        variant="subtle"
        size="md"
        onClick={() => {
          if (routerType === 'legacy') {
            push('/');
          } else {
            go({ to: '/' });
          }
        }}
      >
        {translate('pages.error.backHome', 'Back Home')}
      </Button>
    </Flex>
  );
};
