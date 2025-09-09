'use client';

import { Checkbox, ScrollArea, Stack, Textarea, TextInput } from '@mantine/core';
import { Edit } from '@/components/admin';
import { useForm } from '@/hooks/admin';

export default function BannerEdit() {
  const { saveButtonProps, getInputProps, refineCore } = useForm({
    initialValues: {
      title: '',
      description: '',
      is_active: false,
      cta_text: '',
      cta_url: '',
    },
  });

  const bannerData = refineCore?.query?.data?.data;

  return (
    <ScrollArea>
      <Edit saveButtonProps={saveButtonProps} isLoading={refineCore?.query?.isLoading}>
        <form>
          <Stack>
            <TextInput
              id="title"
              label="Title"
              placeholder="Banner title"
              {...getInputProps('title')}
              required
            />
            <Textarea
              id="description"
              label="Description"
              placeholder="Banner description (optional)"
              rows={3}
              {...getInputProps('description')}
            />
            <Checkbox
              id="is_active"
              label="Active"
              description="Display this banner on the website and parent portal"
              {...getInputProps('is_active', { type: 'checkbox' })}
            />
            <TextInput
              id="cta_text"
              label="Call to Action Text"
              placeholder="Learn More (optional)"
              {...getInputProps('cta_text')}
            />
            <TextInput
              id="cta_url"
              label="Call to Action URL"
              placeholder="https://example.com (optional)"
              {...getInputProps('cta_url')}
            />
          </Stack>
        </form>
      </Edit>
    </ScrollArea>
  );
}