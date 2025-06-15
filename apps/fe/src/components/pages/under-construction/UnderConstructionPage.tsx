'use client';

import Link from 'next/link';
import classes from './UnderConstructionPage.module.scss';
import { LuConstruction } from 'react-icons/lu';
import { Button, Container, Divider, Flex, Text, Title } from '@mantine/core';
import { ContactInfo } from '@/components/ContactInfo/ContactInfo';
import { Footer } from '@/components/Footer/Footer';
import { SiteHeader } from '@/components/SiteHeader/SiteHeader';

export const UnderConstructionPage = () => {
  return (
    <Flex direction="column" justify="flex-start">
      <SiteHeader />
      <div className={classes.underConstructionSection}>
        <Container className={classes.underConstructionInner}>
          <LuConstruction className={classes.constructionIcon} />
          <Title className={classes.underConstructionTitle}>
            Under Construction
          </Title>
          <Text className={classes.underConstructionText}>
            We&apos;re working hard to bring you an amazing experience. This
            page will be available soon! In the meantine:
          </Text>
          <Button
            component={Link}
            href="mailto:office@dnwbus.com"
            classNames={{
              root: classes.button,
            }}
            radius="lg"
            size="lg"
          >
            Contact Us
          </Button>
          <Text className={classes.underConstructionText}>
            Thank you for your patience as we improve our services.
          </Text>
          <Divider
            classNames={{
              root: classes.divider,
            }}
          />
          <ContactInfo />
        </Container>
      </div>
      <Footer />
    </Flex>
  );
};
