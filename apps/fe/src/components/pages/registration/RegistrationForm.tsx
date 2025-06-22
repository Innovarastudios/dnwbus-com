'use client';

import { useEffect, useState } from 'react';
import { mapValues } from 'lodash-es';
import { Money } from 'ts-money';
import { Stack } from '@mantine/core';
import { GeocodedAddress } from '@/components/fields/text/AddressInput/hooks/usePlacesAutocomplete';
import { StudentDto } from '@/lib/registration/interfaces';
import { DnwStepper, FormControls, FormHeader, StepData } from '@/components/DnwStepper';
import { ParentInfoStep } from './steps/ParentInfoStep/ParentInfoStep';
import { ChildInfo, SchoolOption, StudentInfoStep } from './steps/StudentInfoStep/StudentInfoStep';
import { useRouter, useSearchParams } from 'next/navigation';
import { DoorToDoorSettings, DoorToDoorStep } from './steps/DoorToDoorStep/DoorToDoorStep';
import { TermsAndConditionsStep } from './steps/TermsAndConditionsStep';

enum RegFormStep {
  ParentInfo = 0,
  StudentInfo = 1,
  DoorToDoor = 2,
  TermsAndConditions = 3,
  PaymentPolicy = 4,
  OrderSummary = 5,
  ConfirmationAndReceipt = 6,
}

const STEP_DATA: StepData[] = [
  {
    label: 'Parent Info',
    description: 'Enter your parent information',
  },
  {
    label: 'Student Info',
    description: 'Enter your student information',
  },
  {
    label: 'Door to Door',
    description: 'Enter your door to door information',
  },
  {
    label: 'Terms and Conditions',
    description: 'Review the terms and conditions',
  },
  {
    label: 'Payment Policy',
    description: 'Review the payment policy',
  },
  {
    label: 'Order Summary',
    description: 'Review the order summary',
  },
  {
    label: 'Confirmation and Receipt',
    description: 'Review the confirmation and receipt',
  },
];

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
      is_door_to_door_offered: boolean;
      door_to_door_price_per_family_units: number | null;
      door_to_door_price_per_student_units: number | null;
    }[]
  >;
}

export function RegistrationForm({
  initialData,
  schools,
  routeOptionsBySchool,
}: RegistrationFormProps) {
  const initialStep = RegFormStep.ParentInfo;
  const [active, setActive] = useState(initialStep);
  const searchParams = useSearchParams();
  const router = useRouter();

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
    })) || [
      {
        name: '',
      },
    ],
  );

  const [doorToDoorSettings, setDoorToDoorSettings] = useState<DoorToDoorSettings>(
    initialData?.students?.reduce((acc, student) => {
      if (student.routeOptionId) {
        acc[student.routeOptionId] = true;
      }
      return acc;
    }, {} as DoorToDoorSettings) || {});

  const [billingAddress, setBillingAddress] = useState('');
  const [billingAddressComponents, setBillingAddressComponents] =
    useState<GeocodedAddress | null>(null);
  const [useParentAddress, setUseParentAddress] = useState(true);

  const [isLoading, setIsLoading] = useState(false);
  const [acknowledged, setAcknowledged] = useState({
    terms: false,
    policies: false,
    payment: false,
  });
  const [finalReviewMode, setFinalReviewMode] = useState(false);
  const isAllAcknowledged = Object.values(acknowledged).every(Boolean);

  // Sync step from URL on mount
  useEffect(() => {
    const stepFromUrl = Number(searchParams.get('step'));
    if (!isNaN(stepFromUrl) && stepFromUrl !== active) {
      setActive(stepFromUrl);
    }
    const finalReviewModeFromUrl = searchParams.get('finalReviewMode');
    if (finalReviewModeFromUrl) {
      setFinalReviewMode(finalReviewModeFromUrl === 'true');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  // Update URL when step changes
  useEffect(() => {
    const params = new URLSearchParams(Array.from(searchParams.entries()));
    params.set('step', String(active));
    params.set('finalReviewMode', String(finalReviewMode));
    router.replace(`?${params.toString()}`, {
      scroll: false,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, finalReviewMode, router, searchParams]);

  const formattedRouteOptionsBySchool = mapValues(
    routeOptionsBySchool,
    (opts) =>
      opts.map((opt) => ({
        id: opt.id,
        name: opt.name,
        price: new Money(opt.price_units, opt.price_currency),
        is_door_to_door_offered: opt.is_door_to_door_offered,
        door_to_door_price_per_family_units:
          opt.door_to_door_price_per_family_units,
        door_to_door_price_per_student_units:
          opt.door_to_door_price_per_student_units,
      })),
  );
  const header = <Stack>
    <FormHeader
      title="School Bus Registration"
      subtitle="Follow the steps to complete your registration."
    />
    <DnwStepper
      steps={STEP_DATA}
      currentStep={active}
      onNext={() => setActive(active + 1)}
      onPrevious={() => setActive(active - 1)}
    />
  </Stack>;

  const body = (() => {
    switch (active) {
      case RegFormStep.ParentInfo:
        return <ParentInfoStep value={parentInfo} onChange={setParentInfo} />
      case RegFormStep.StudentInfo:
        return <StudentInfoStep
          value={childrenInfo}
          onChange={setChildrenInfo}
          schools={schools}
          routeOptionsBySchool={formattedRouteOptionsBySchool}
        />;
      case RegFormStep.DoorToDoor:
        return <DoorToDoorStep
          children={childrenInfo}
          schools={schools}
          routeOptions={Object.values(formattedRouteOptionsBySchool).flatMap(opts => opts)}
          value={doorToDoorSettings}
          onChange={setDoorToDoorSettings}
        />;
      case RegFormStep.TermsAndConditions:
        return <TermsAndConditionsStep
          onAgree={() => setActive(active + 1)}
          isLoading={isLoading}
        />
      case RegFormStep.PaymentPolicy:
        return <p>Payment policy</p>
      case RegFormStep.OrderSummary:
        return <p>Order summary</p>
    }
  })();

  const footer = <FormControls
    steps={STEP_DATA}
    currentStep={active}
    onNext={() => setActive(active + 1)}
    onPrevious={() => setActive(active - 1)}
  />;

  return (
    <Stack p="md" h="100%" align='space-between'>
      {header}
      {body}
      {footer}
    </Stack>
  );
}
