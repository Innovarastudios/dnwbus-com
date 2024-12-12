'use client';

import Image from 'next/image';
import classes from './HomePage.module.scss';
import { Divider, Flex, Text, Title } from '@mantine/core';
import { ContentCard } from '@/components/ContentCard/ContentCard';
import { Footer } from '@/components/Footer/Footer';
import { Hero } from '@/components/Hero/Hero';
import { LearnMoreButton } from '@/components/LearnMoreButton/LearnMoreButton';
import { SiteHeader } from '@/components/SiteHeader/SiteHeader';
import cartoonBus from './cartoon-bus.png';

export const HomePage = () => {
  return (
    <Flex direction="column" justify="flex-start">
      <SiteHeader />
      <Hero />
      <div className={classes.cardContainer}>
        <div className={classes.card}>
          <ContentCard
            title={
              <>
                We are a small company,
                <br />
                with big hearts.
              </>
            }
          >
            Committed to safely transporting your children to and from school.
            <br />
            After starting out in 2016 with only two buses, we now have 31 buses in our fleet,
            serving over 23 schools, with over 1000 students in our care. We welcome all inquiries
            and are always available to discuss your needs.
          </ContentCard>
        </div>
      </div>
      <div className={classes.charterSection}>
        <Text size="xl">
          We welcome the opportunity to provide you with the information you need to plan your bus
          charter and assist you in making your outing safe and successful.
        </Text>
        <LearnMoreButton />
        <Image src={cartoonBus} alt="" className={classes.busGraphic} />
      </div>
      <div className={classes.contactSection}>
        <Title className={classes.contactTitle}>How to contact us</Title>
        <Divider
          classNames={{
            root: classes.divider,
          }}
        />
        <div className={classes.contactInfo}>
          <Flex direction="column" ta="center">
            <Text size="xl" lh="xs" fw={900}>
              Address
            </Text>
            <Text size="xl" lh="xs">
              Overbrook Place 147
              <br />
              Toronto, ON M3H 4R1
            </Text>
          </Flex>
          <Flex direction="column" ta="center">
            <Text size="xl" lh="xs" fw={900}>
              Phone
            </Text>
            <Text size="xl" lh="xs">
              416-642-2006
            </Text>
          </Flex>
          <Flex direction="column" ta="center">
            <Text size="xl" lh="xs" fw={900}>
              Email
            </Text>
            <Text size="xl" lh="xs">
              office@dnwbus.com
            </Text>
          </Flex>
        </div>
      </div>
      <Footer />
    </Flex>
  );
};
