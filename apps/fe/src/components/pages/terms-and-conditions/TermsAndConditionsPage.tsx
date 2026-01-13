'use client';

import { Container, Flex, Stack } from '@mantine/core';
import { DnwTitle } from '@/components/DnwTitle';
import { Footer } from '@/components/Footer/Footer';
import { SiteHeader } from '@/components/SiteHeader/SiteHeader';
import { TermsContent } from './terms';
import classes from './TermsAndConditionsPage.module.css';

export function TermsAndConditionsPage({
  termsMarkdown,
}: {
  termsMarkdown: string;
}) {
  return (
    <Flex direction="column" justify="flex-start" className={classes.wrapper}>
      <SiteHeader />
      <Container className={classes.container}>
        <DnwTitle order={1} className={classes.title} ta="center" mb="lg">
          Terms and Conditions
        </DnwTitle>
        <Stack className={classes.content}>
          <TermsContent termsMarkdown={termsMarkdown} />
        </Stack>
      </Container>
      <Footer />
    </Flex>
  );
}
