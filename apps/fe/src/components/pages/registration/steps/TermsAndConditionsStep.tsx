'use client';

import { useRef, useState, useEffect } from 'react';
import { Box, Button, Paper, ScrollArea, Text } from '@mantine/core';
import { DnwTitle } from '@/components/DnwTitle';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import classes from './TermsAndConditionsStep.module.css';

interface TermsAndConditionsStepProps {
  onAgree: () => void;
  isLoading?: boolean;
}

export function TermsAndConditionsStep({ onAgree, isLoading }: TermsAndConditionsStepProps) {
  const [hasScrolledToBottom, setHasScrolledToBottom] = useState(false);
  const [isAgreed, setIsAgreed] = useState(false);
  const [markdownContent, setMarkdownContent] = useState<string>('');
  const [isLoadingContent, setIsLoadingContent] = useState(true);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);

  // Load markdown content
  useEffect(() => {
    const loadTermsContent = async () => {
      try {
        const response = await fetch('/content/terms-and-conditions.md');
        if (response.ok) {
          const content = await response.text();
          setMarkdownContent(content);
        } else {
          console.error('Failed to load terms and conditions');
          // Fallback content
          setMarkdownContent('# Terms and Conditions\n\nUnable to load terms and conditions. Please contact support.');
        }
      } catch (error) {
        console.error('Error loading terms and conditions:', error);
        setMarkdownContent('# Terms and Conditions\n\nUnable to load terms and conditions. Please contact support.');
      } finally {
        setIsLoadingContent(false);
      }
    };

    loadTermsContent();
  }, []);

  const handleScroll = () => {
    if (!viewportRef.current) return;

    const { scrollTop, scrollHeight, clientHeight } = viewportRef.current;
    // Check if scrolled to bottom with 5px tolerance
    const isAtBottom = scrollHeight - scrollTop <= clientHeight + 5;

    if (isAtBottom && !hasScrolledToBottom) {
      setHasScrolledToBottom(true);
    }
  };

  const handleAgree = () => {
    setIsAgreed(true);
    onAgree();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0 }}>
      <Box mb="md" flex={0}>
        <DnwTitle order={2} mb="xs">Terms and Conditions</DnwTitle>
        <Text size="sm" c="dimmed">
          Please read and agree to the terms and conditions before proceeding.
        </Text>
      </Box>

      <Paper
        shadow="sm"
        radius="md"
        withBorder
        className={classes.termsContainer}
        style={{
          display: 'flex',
          flexDirection: 'column',
          flex: 1,
          minHeight: 0,
          position: 'relative',
        }}
      >
        <ScrollArea
          ref={scrollAreaRef}
          viewportRef={viewportRef}
          onScrollPositionChange={handleScroll}
          className={classes.scrollArea}
          style={{ flex: 1, minHeight: 0 }}
        >
          <Box p="lg" className={classes.termsContent}>
            {isLoadingContent ? (
              <Text>Loading terms and conditions...</Text>
            ) : (
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  h1: ({ children }) => <DnwTitle order={1} mb="md">{children}</DnwTitle>,
                  h2: ({ children }) => <DnwTitle order={3} size="h4" mt="lg" mb="sm">{children}</DnwTitle>,
                  h3: ({ children }) => <DnwTitle order={4} size="h5" mt="md" mb="sm">{children}</DnwTitle>,
                  p: ({ children }) => <Text mb="md">{children}</Text>,
                  ul: ({ children }) => <Box component="ul" ml="xl" mb="md">{children}</Box>,
                  li: ({ children }) => <Text component="li" mb="xs">{children}</Text>,
                  strong: ({ children }) => <Text component="strong" fw={700}>{children}</Text>,
                }}
              >
                {markdownContent}
              </ReactMarkdown>
            )}
          </Box>
        </ScrollArea>

        {!hasScrolledToBottom && (
          <Box
            className={classes.scrollOverlay}
            style={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              height: '80px',
              background: 'linear-gradient(transparent 0%, rgba(97, 76, 46, 0.5) 40%, rgba(97, 76, 46, 0.95) 100%)',
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'center',
              pointerEvents: 'none',
              zIndex: 10,
              borderBottomLeftRadius: 'calc(var(--mantine-radius-md) - 1px)',
              borderBottomRightRadius: 'calc(var(--mantine-radius-md) - 1px)',
            }}
          >
            <Box
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
              }}
            >
              <Box className={classes.arrowContainer}>
                <div className={classes.arrow}>↓</div>
              </Box>
              <Text
                fw={700}
                c="white"
                size="sm"
                style={{
                  textAlign: 'center',
                  textShadow: '0 1px 2px rgba(0, 0, 0, 0.5)',
                  color: '#ffffff',
                }}
              >
                Scroll to the end to agree
              </Text>
              <Box className={classes.arrowContainer}>
                <div className={classes.arrow}>↓</div>
              </Box>
            </Box>
          </Box>
        )}
      </Paper>

      <Box mt="md" flex={0}>
        <Button
          fullWidth
          size="lg"
          disabled={!hasScrolledToBottom || isAgreed || isLoading}
          onClick={handleAgree}
          loading={isLoading}
          color="schoolBusYellow"
          className={!hasScrolledToBottom || isAgreed || isLoading ? classes.disabledButton : ''}
        >
          {isAgreed ? 'Agreed' : 'I Agree'}
        </Button>
      </Box>
    </div>
  );
}