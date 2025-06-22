'use client';

import { useEffect, useState } from 'react';
import { mapValues } from 'lodash-es';
import { Money } from 'ts-money';
import { Stack } from '@mantine/core';
import { GeocodedAddress } from '@/components/fields/text/AddressInput/hooks/usePlacesAutocomplete';
import { StudentDto } from '@/lib/registration/interfaces';
import { DnwStepper, FormControls, FormHeader, StepData } from '@/components/DnwStepper';
import { ParentInfoStep } from './steps/ParentInfoStep/ParentInfoStep';
import { ChildInfo, SchoolOption, RouteOption, StudentInfoStep } from './steps/StudentInfoStep/StudentInfoStep';
import { useRouter } from 'next/navigation';
import { DoorToDoorSettings, DoorToDoorStep } from './steps/DoorToDoorStep/DoorToDoorStep';
import { TermsAndConditionsStep } from './steps/TermsAndConditionsStep';
import { PaymentPolicyStep } from './steps/PaymentPolicyStep';
import { OrderSummaryStep } from './steps/OrderSummaryStep';

enum RegFormStep {
  ParentInfo = 0,
  StudentInfo = 1,
  DoorToDoor = 2,
  TermsAndConditions = 3,
  PaymentPolicy = 4,
  OrderSummary = 5,
  ConfirmationAndReceipt = 6,
}

// Map step numbers to URL step names
const STEP_NUMBER_TO_NAME: Record<number, string> = {
  [RegFormStep.ParentInfo]: 'parent-info',
  [RegFormStep.StudentInfo]: 'student-info',
  [RegFormStep.DoorToDoor]: 'door-to-door',
  [RegFormStep.TermsAndConditions]: 'terms-and-conditions',
  [RegFormStep.PaymentPolicy]: 'payment-policy',
  [RegFormStep.OrderSummary]: 'order-summary',
  [RegFormStep.ConfirmationAndReceipt]: 'confirmation',
};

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
  currentStep?: number;
  termsContent?: string; // Pre-loaded terms content for SSR
}

export function RegistrationForm({
  initialData,
  schools,
  routeOptionsBySchool,
  currentStep = RegFormStep.ParentInfo,
  termsContent,
}: RegistrationFormProps) {
  const [active, setActive] = useState(currentStep);
  const router = useRouter();

  // Sync local state with route parameter changes
  useEffect(() => {
    setActive(currentStep);
    // Reset terms agreement if navigating away from terms step
    if (currentStep !== RegFormStep.TermsAndConditions) {
      setHasAgreedToTerms(false);
    }
    // Reset payment policy acknowledgment if navigating away from payment policy step
    if (currentStep !== RegFormStep.PaymentPolicy) {
      setHasAcknowledgedPaymentPolicy(false);
    }
  }, [currentStep]);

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
  const [hasAgreedToTerms, setHasAgreedToTerms] = useState(false);
  const [hasAcknowledgedPaymentPolicy, setHasAcknowledgedPaymentPolicy] = useState(false);
  const isAllAcknowledged = Object.values(acknowledged).every(Boolean);

  // Navigation functions
  const navigateToStep = (stepNumber: number) => {
    const stepName = STEP_NUMBER_TO_NAME[stepNumber];
    if (stepName) {
      router.push(`/portal/register/${stepName}`, { scroll: false });
    }
  };

  const handleNext = () => {
    const nextStep = active + 1;
    setActive(nextStep);
    navigateToStep(nextStep);
  };

  const handleTermsAgreement = () => {
    setHasAgreedToTerms(true);
  };

  const handlePrevious = () => {
    const prevStep = active - 1;
    setActive(prevStep);
    navigateToStep(prevStep);
  };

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
      onNext={handleNext}
      onPrevious={handlePrevious}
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
          students={childrenInfo}
          schools={schools}
          routeOptions={Object.values(formattedRouteOptionsBySchool).flatMap(opts => opts)}
          value={doorToDoorSettings}
          onChange={setDoorToDoorSettings}
        />;
      case RegFormStep.TermsAndConditions:
        return <TermsAndConditionsStep
          onAgree={handleTermsAgreement}
          isLoading={isLoading}
          termsContent={termsContent}
        />
      case RegFormStep.PaymentPolicy:
        return <PaymentPolicyStep
          acknowledged={hasAcknowledgedPaymentPolicy}
          onAcknowledgeChange={setHasAcknowledgedPaymentPolicy}
        />
      case RegFormStep.OrderSummary:
        return <OrderSummaryStep
          parentInfo={parentInfo}
          students={childrenInfo}
          schools={schools}
          routeOptions={Object.values(formattedRouteOptionsBySchool).flatMap(opts => opts)}
          doorToDoorSettings={doorToDoorSettings}
          paymentMethod={{ type: 'credit_card', last4: '1234', brand: 'visa' }} // TODO: Add actual payment method state
        />
    }
  })();

  const footer = <FormControls
    steps={STEP_DATA}
    currentStep={active}
    onNext={handleNext}
    onPrevious={handlePrevious}
    isNextDisabled={
      (active === RegFormStep.TermsAndConditions && !hasAgreedToTerms) ||
      (active === RegFormStep.PaymentPolicy && !hasAcknowledgedPaymentPolicy)
    }
  />;

  return (
    <Stack p="md" h="100%" align='space-between'>
      {header}
      {body}
      {footer}
    </Stack>
  );
}
