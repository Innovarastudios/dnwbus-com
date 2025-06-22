'use client';

import Link from 'next/link';
import classes from './UnderConstructionPage.module.css';
import { LuConstruction } from 'react-icons/lu';
import { Button, Container, Divider, Flex, Text } from '@mantine/core';
import { ContactInfo } from '@/components/ContactInfo/ContactInfo';
import { Footer } from '@/components/Footer/Footer';
import { SiteHeader } from '@/components/SiteHeader/SiteHeader';

import { DnwTitle } from '@/components/DnwTitle';
export const UnderConstructionPage = () => {
  return (
    <Flex direction="column" justify="flex-start">
      <SiteHeader />
      <div className={classes.underConstructionSection}>
        <Container className={classes.underConstructionInner}>
          <LuConstruction className={classes.constructionIcon} />
          <DnwTitle className={classes.underConstructionTitle}>
            Under Construction
          </DnwTitle>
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
