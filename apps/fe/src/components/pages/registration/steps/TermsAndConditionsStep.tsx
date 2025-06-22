'use client';

import { useRef, useState } from 'react';
import { Box, Button, Paper, ScrollArea, Text } from '@mantine/core';
import { DnwTitle } from '@/components/DnwTitle';
import classes from './TermsAndConditionsStep.module.css';

interface TermsAndConditionsStepProps {
  onAgree: () => void;
  isLoading?: boolean;
}

export function TermsAndConditionsStep({ onAgree, isLoading }: TermsAndConditionsStepProps) {
  const [hasScrolledToBottom, setHasScrolledToBottom] = useState(false);
  const [isAgreed, setIsAgreed] = useState(false);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);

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
            <Text fw={500} mb="sm">Last Updated: January 2025</Text>

            <Text mb="sm">
              Welcome to Darchei Noam Ways! These terms and conditions outline the rules and
              regulations for the use of Darchei Noam Ways&apos; bus transportation services.
            </Text>

            <Text mb="md">
              By registering for our services, we assume you accept these terms and conditions.
              Do not continue to use Darchei Noam Ways services if you do not agree to all of
              the terms and conditions stated on this page.
            </Text>

            <DnwTitle order={3} size="h4" mt="lg" mb="sm">1. Service Agreement</DnwTitle>
            <Text mb="sm">
              By enrolling your child(ren) in our transportation service, you agree to the
              terms outlined in this agreement for the entire school year.
            </Text>
            <Text mb="md">
              Transportation services are provided based on predetermined routes and schedules.
              Any changes to routes or schedules will be communicated in advance when possible.
            </Text>

            <DnwTitle order={3} size="h4" mt="lg" mb="sm">2. Payment Terms</DnwTitle>
            <Text mb="sm">
              Payment for transportation services is due according to the payment schedule
              selected during registration. Late payments may result in suspension of service.
            </Text>
            <Text mb="md">
              All fees are non-refundable except in cases of service cancellation by
              Darchei Noam Ways.
            </Text>

            <DnwTitle order={3} size="h4" mt="lg" mb="sm">3. Safety and Conduct</DnwTitle>
            <Text mb="sm">
              Students must follow all safety rules and driver instructions while on the bus.
              This includes:
            </Text>
            <Box component="ul" ml="xl" mb="md">
              <li>Remaining seated while the bus is in motion</li>
              <li>Keeping aisles clear of bags and belongings</li>
              <li>Following the driver&apos;s instructions at all times</li>
              <li>Treating other students and staff with respect</li>
            </Box>
            <Text mb="md">
              Repeated violations of safety rules may result in suspension or termination of
              transportation privileges.
            </Text>

            <DnwTitle order={3} size="h4" mt="lg" mb="sm">4. Pickup and Drop-off</DnwTitle>
            <Text mb="sm">
              Parents/guardians are responsible for ensuring children are at the designated
              pickup location on time. Buses will wait a maximum of 2 minutes at each stop.
            </Text>
            <Text mb="md">
              An authorized adult must be present at the drop-off location for students in
              grades K-3. If no authorized adult is present, the child will be returned to
              school.
            </Text>

            <DnwTitle order={3} size="h4" mt="lg" mb="sm">5. Weather and Emergencies</DnwTitle>
            <Text mb="sm">
              In case of inclement weather or emergencies, service may be delayed or cancelled.
              We will make every effort to notify parents as soon as possible through our
              communication system.
            </Text>
            <Text mb="md">
              Parents are responsible for having alternative transportation arrangements in
              case of service disruptions.
            </Text>

            <DnwTitle order={3} size="h4" mt="lg" mb="sm">6. Liability</DnwTitle>
            <Text mb="sm">
              Darchei Noam Ways maintains appropriate insurance coverage for all vehicles and
              operations. However, we are not responsible for personal items left on buses.
            </Text>
            <Text mb="md">
              Parents/guardians agree to indemnify and hold harmless Darchei Noam Ways from
              any claims arising from their child&apos;s behavior that causes injury or damage.
            </Text>

            <DnwTitle order={3} size="h4" mt="lg" mb="sm">7. Privacy</DnwTitle>
            <Text mb="sm">
              We respect your privacy and will only use personal information for the purpose
              of providing transportation services. We will not share your information with
              third parties except as required by law.
            </Text>

            <DnwTitle order={3} size="h4" mt="lg" mb="sm">8. Modifications</DnwTitle>
            <Text mb="sm">
              Darchei Noam Ways reserves the right to modify these terms and conditions at
              any time. Parents will be notified of any significant changes.
            </Text>

            <DnwTitle order={3} size="h4" mt="lg" mb="sm">9. Contact Information</DnwTitle>
            <Text mb="sm">
              For questions or concerns regarding these terms and conditions, please contact
              us at:
            </Text>
            <Text mb="xs">Phone: 416-642-2006</Text>
            <Text mb="xs">Email: office@dnwbus.com</Text>
            <Text mb="lg">Address: 147 Overbrook Place, Toronto, ON M3H 4R1</Text>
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