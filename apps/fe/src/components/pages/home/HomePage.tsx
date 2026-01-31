'use client';

import Image from 'next/image';
import { Container, Divider, Flex, Text } from '@mantine/core';
import { BannerContainer } from '@/components/Banner';
import { ContactInfo } from '@/components/ContactInfo/ContactInfo';
import { ContentCard } from '@/components/ContentCard/ContentCard';
import { DnwTitle } from '@/components/DnwTitle';
import { Footer } from '@/components/Footer/Footer';
import { Hero } from '@/components/Hero/Hero';
import { LearnMoreButton } from '@/components/LearnMoreButton/LearnMoreButton';
import { DriverRibbon } from '@/components/DriverRibbon/DriverRibbon';
import { SiteHeader } from '@/components/SiteHeader/SiteHeader';
import { BannerData } from '@/lib/banner';
import cartoonBus from './cartoon-bus.png';
import classes from './HomePage.module.css';

interface HomePageProps {
  activeBanner: BannerData | null;
}

export const HomePage = ({ activeBanner }: HomePageProps) => {
  return (
    <Flex direction="column" justify="flex-start">
      <BannerContainer banner={activeBanner} />
      <SiteHeader />
      <DriverRibbon />
      <Hero />
      <div className={classes.cardContainer}>
        <Container className={classes.card}>
          <ContentCard
            title={
              <Text size="xl" fw={900} mb="xs" className={classes.cardTitle}>
                We are a small company,&nbsp;
                <br />
                with big hearts.
              </Text>
            }
          >
            <Text size="md">
              Committed to safely transporting your children to and from school.
              <br />
              After starting out in 2016 with only two buses, we now have 31
              buses in our fleet, serving over 23 schools, with over 1000
              students in our care. We welcome all inquiries and are always
              available to discuss your needs.
            </Text>
          </ContentCard>
        </Container>
      </div>
      <div className={classes.charterSection}>
        <div className={classes.charterContent}>
          <Text size="lg" className={classes.charterText}>
            We welcome the opportunity to provide you with the information you
            need to plan your bus charter and assist you in making your outing
            safe and successful.
          </Text>
          <LearnMoreButton />
        </div>
        <Image src={cartoonBus} alt="" className={classes.busGraphic} />
      </div>
      <div className={classes.contactSection}>
        <Container>
          <DnwTitle className={classes.contactTitle}>
            How to contact us
          </DnwTitle>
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
