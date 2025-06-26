'use client';

import { useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Box, Button, Paper, Text } from '@mantine/core';
import { DnwTitle } from '@/components/DnwTitle';
import classes from './TermsAndConditionsStep.module.css';

interface TermsAndConditionsStepProps {
  onAgree: () => void;
  isLoading?: boolean;
  hasAgreedToTerms?: boolean;
  termsContent?: string; // Pre-loaded terms content for SSR
}

export function TermsAndConditionsStep({
  onAgree,
  isLoading,
  hasAgreedToTerms,
  termsContent,
}: TermsAndConditionsStepProps) {
  const [isAgreed, setIsAgreed] = useState(hasAgreedToTerms ?? false);
  const [markdownContent, setMarkdownContent] = useState<string>(
    termsContent || '',
  );
  const [isLoadingContent, setIsLoadingContent] = useState(!termsContent);

  // Load markdown content (only if not pre-loaded via props)
  useEffect(() => {
    // Skip loading if content was already provided via props
    if (termsContent) return;

    const loadTermsContent = async () => {
      try {
        const response = await fetch('/content/terms-and-conditions.md');
        if (response.ok) {
          const content = await response.text();
          setMarkdownContent(content);
        } else {
          console.error('Failed to load terms and conditions');
          // Fallback content
          setMarkdownContent(
            '# Terms and Conditions\n\nUnable to load terms and conditions. Please contact support.',
          );
        }
      } catch (error) {
        console.error('Error loading terms and conditions:', error);
        setMarkdownContent(
          '# Terms and Conditions\n\nUnable to load terms and conditions. Please contact support.',
        );
      } finally {
        setIsLoadingContent(false);
      }
    };

    loadTermsContent();
  }, [termsContent]);

  const handleAgree = () => {
    setIsAgreed(true);
    onAgree();
  };

  return (
    <div>
      <Box mb="md">
        <DnwTitle order={2} mb="xs">
          Terms and Conditions
        </DnwTitle>
        <Text size="sm" c="dimmed">
          Please read and agree to the terms and conditions before proceeding.
        </Text>
      </Box>

      <Paper
        shadow="sm"
        radius="md"
        withBorder
        className={classes.termsContainer}
      >
        <Box p="lg" className={classes.termsContent}>
          {isLoadingContent ? (
            <Text>Loading terms and conditions...</Text>
          ) : (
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
              {markdownContent}
            </ReactMarkdown>
          )}
        </Box>
      </Paper>

      <Box mt="md">
        <Button
          fullWidth
          size="lg"
          disabled={isAgreed || isLoading}
          onClick={handleAgree}
          loading={isLoading}
          color="schoolBusYellow"
          className={isAgreed || isLoading ? classes.disabledButton : ''}
        >
          {isAgreed ? 'Agreed' : 'I Agree'}
        </Button>
      </Box>
    </div>
  );
}
