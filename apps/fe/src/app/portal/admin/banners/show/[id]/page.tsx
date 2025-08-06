'use client';

import { Anchor, Badge, Stack, Text, Title } from '@mantine/core';
import { Show, TextField, BooleanField } from '@/components/admin';
import { useShow } from '@refinedev/core';

interface Banner {
  id: number;
  title: string;
  description?: string;
  is_active: boolean;
  cta_text?: string;
  cta_url?: string;
  created_at: string;
  updated_at: string;
}

export default function BannerShow() {
  const { queryResult } = useShow<Banner>();
  const { data, isLoading } = queryResult;

  const record = data?.data;

  return (
    <Show isLoading={isLoading}>
      {record && (
        <Stack spacing="md">
          <TextField
            value={record.id}
            label="ID"
          />
          
          <TextField
            value={record.title}
            label="Title"
          />
          
          <div>
            <Text size="sm" fw={500} mb={4}>
              Description
            </Text>
            {record.description ? (
              <Text size="sm">{record.description}</Text>
            ) : (
              <Text size="sm" c="dimmed" fs="italic">
                No description
              </Text>
            )}
          </div>
          
          <div>
            <Text size="sm" fw={500} mb={4}>
              Status
            </Text>
            <Badge color={record.is_active ? 'green' : 'gray'} variant="filled">
              {record.is_active ? 'Active' : 'Inactive'}
            </Badge>
          </div>
          
          <div>
            <Text size="sm" fw={500} mb={4}>
              Call to Action
            </Text>
            {record.cta_text && record.cta_url ? (
              <Stack spacing={4}>
                <Text size="sm">
                  <strong>Text:</strong> {record.cta_text}
                </Text>
                <Text size="sm">
                  <strong>URL:</strong>{' '}
                  <Anchor href={record.cta_url} target="_blank">
                    {record.cta_url}
                  </Anchor>
                </Text>
              </Stack>
            ) : (
              <Text size="sm" c="dimmed" fs="italic">
                No call to action
              </Text>
            )}
          </div>
          
          <TextField
            value={new Date(record.created_at).toLocaleString()}
            label="Created At"
          />
          
          <TextField
            value={new Date(record.updated_at).toLocaleString()}
            label="Updated At"
          />
        </Stack>
      )}
    </Show>
  );
}