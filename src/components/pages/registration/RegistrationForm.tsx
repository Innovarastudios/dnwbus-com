'use client';

import { useCallback, useState } from 'react';
import { Button, Container, Group, Stack, Stepper, Title } from '@mantine/core';
import { GeocodedAddress } from '@/components/fields/text/AddressInput/hooks/usePlacesAutocomplete';
import { Json } from '@/components/Json';
import { ChildInfo, ChildInfoStep } from './steps/ChildInfoStep';
import { ParentInfoStep } from './steps/ParentInfoStep';
import { ReviewStep } from './steps/ReviewStep';

export interface RegistrationFormProps {
  initialData?: {
    id: string;
    first_name?: string;
    last_name?: string;
    prefix?: string;
    phone_number?: string;
    email?: string;
    address?: string;
    address_components?: GeocodedAddress;
  };
}

export function RegistrationForm({ initialData }: RegistrationFormProps) {
  const [active, setActive] = useState(0);

  // State for parent info form
  const [parentInfo, setParentInfo] = useState({
    prefix: initialData?.prefix || '',
    first_name: initialData?.first_name || '',
    last_name: initialData?.last_name || '',
    email: initialData?.email || '',
    phone_number: initialData?.phone_number || '',
    address: initialData?.address || '',
    address_components: initialData?.address_components || null,
  });

  const [childrenInfo, setChildrenInfo] = useState<ChildInfo[]>([]);

  const nextStep = useCallback(async () => {
    if (active === 0) {
      const response = await fetch('/api/registration/parent_info', {
        method: 'POST',
        body: JSON.stringify(parentInfo),
      });
      if (!response.ok) {
        throw new Error('Failed to save parent info');
      }
    }
    setActive((current) => (current < 2 ? current + 1 : current));
  }, [active, parentInfo]);
  const prevStep = () =>
    setActive((current) => (current > 0 ? current - 1 : current));

  return (
    <Container size="md">
      <Stack>
        <Title order={1}>Registration</Title>
        <Stepper active={active} onStepClick={setActive}>
          <Stepper.Step label="Parent Information">
            <ParentInfoStep value={parentInfo} onChange={setParentInfo} />
          </Stepper.Step>
          <Stepper.Step label="Child Information">
            <ChildInfoStep value={childrenInfo} onChange={setChildrenInfo} />
          </Stepper.Step>
          <Stepper.Step label="Review">
            <ReviewStep />
          </Stepper.Step>
        </Stepper>
        <Group mt="md">
          <Button variant="default" onClick={prevStep} disabled={active === 0}>
            Back
          </Button>
          <Button onClick={nextStep} disabled={active === 2}>
            Save and continue
          </Button>
        </Group>
        <Json data={{ parentInfo, initialData }} />
      </Stack>
    </Container>
  );
}
