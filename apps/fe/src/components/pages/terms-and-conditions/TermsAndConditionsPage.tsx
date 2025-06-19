'use client';

import { Container, Flex, Stack, Title } from '@mantine/core';
import { Footer } from '@/components/Footer/Footer';
import { SiteHeader } from '@/components/SiteHeader/SiteHeader';
import { TermsContent } from './terms';
import classes from './TermsAndConditionsPage.module.scss';

export function TermsAndConditionsPage() {
  return (
    <Flex direction="column" justify="flex-start" className={classes.wrapper}>
      <SiteHeader />
      <Container className={classes.container}>
        <Title order={1} className={classes.title} ta="center" mb="lg">
          Terms and Conditions
        </Title>
        <Stack className={classes.content}>
          <TermsContent />
        </Stack>
      </Container>
      <Footer />
    </Flex>
  );
}

