'use client';

import { useCallback, useState } from 'react';
import { mapValues } from 'lodash-es';
import { Money } from 'ts-money';
import { Button, Container, Group, Stack, Stepper, Title } from '@mantine/core';
import { GeocodedAddress } from '@/components/fields/text/AddressInput/hooks/usePlacesAutocomplete';
import { Json } from '@/components/Json';
import { StudentDto } from '@/lib/registration/interfaces';
import {
  ChildInfo,
  ChildInfoStep,
  RouteOption,
  SchoolOption,
} from './steps/ChildInfoStep';
import { ParentInfoStep } from './steps/ParentInfoStep';
import { ReviewStep } from './steps/ReviewStep';

export interface RegistrationFormProps {
  initialData?: {
    id: number;
    first_name?: string;
    last_name?: string;
    prefix?: string;
    phone_number?: string;
    email?: string;
    address?: string;
    address_components?: GeocodedAddress;
    students?: Omit<StudentDto, 'id' | 'registrationFormId'>[];
  };
  schools: SchoolOption[];
  routeOptionsBySchool: Record<
    number,
    {
      id: number;
      name: string;
      price_units: number;
      price_currency: string;
    }[]
  >;
}

export function RegistrationForm({
  initialData,
  schools,
  routeOptionsBySchool,
}: RegistrationFormProps) {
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

  const [childrenInfo, setChildrenInfo] = useState<ChildInfo[]>(
    initialData?.students?.map((student) => ({
      name: student.name,
      age: student.age,
      grade: student.grade,
      school_id: student.schoolId,
      route_option_id: student.routeOptionId,
    })) || [],
  );

  const nextStep = useCallback(async () => {
    if (active === 0) {
      const response = await fetch('/api/registration/parent_info', {
        method: 'POST',
        body: JSON.stringify(parentInfo),
      });
      if (!response.ok) {
        throw new Error('Failed to save parent info');
      }
    } else if (active === 1) {
      const response = await fetch('/api/registration/student_info', {
        method: 'POST',
        body: JSON.stringify({ id: initialData?.id, students: childrenInfo }),
      });
      if (!response.ok) {
        throw new Error('Failed to save student info');
      }
    }
    setActive((current) => (current < 2 ? current + 1 : current));
  }, [active, parentInfo, childrenInfo, initialData?.id]);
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
          <Stepper.Step label="Student Information">
            <ChildInfoStep
              value={childrenInfo}
              onChange={setChildrenInfo}
              schools={schools}
              routeOptionsBySchool={mapValues(routeOptionsBySchool, (opts) => {
                return opts.map((opt) => ({
                  id: opt.id,
                  name: opt.name,
                  price: new Money(opt.price_units, opt.price_currency),
                }));
              })}
            />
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
