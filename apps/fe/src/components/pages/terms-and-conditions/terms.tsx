import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Box, Stack, Text } from '@mantine/core';
import { DnwTitle } from '@/components/DnwTitle';

export interface TermsSection {
  title: string;
  paragraphs: string[];
}

export function TermsContent({ termsMarkdown }: { termsMarkdown: string }) {
  return (
    <Stack gap="sm" className="terms-conditions-content">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ children }) => (
            <DnwTitle order={3} mb="md">
              {children}
            </DnwTitle>
          ),
          h2: ({ children }) => (
            <DnwTitle order={3} size="h4" mt="lg" mb="sm">
              {children}
            </DnwTitle>
          ),
          h3: ({ children }) => (
            <DnwTitle order={3} size="h5" mt="md" mb="sm">
              {children}
            </DnwTitle>
          ),
          p: ({ children }) => (
            <Box component="p" mb="md">
              {children}
            </Box>
          ),
          ul: ({ children }) => (
            <Box component="ul" ml="xl" mb="md">
              {children}
            </Box>
          ),
          li: ({ children }) => (
            <Text component="li" mb="xs">
              {children}
            </Text>
          ),
          strong: ({ children }) => (
            <Text component="strong" fw={700}>
              {children}
            </Text>
          ),
        }}
      >
        {termsMarkdown}
      </ReactMarkdown>
    </Stack>
  );
}
