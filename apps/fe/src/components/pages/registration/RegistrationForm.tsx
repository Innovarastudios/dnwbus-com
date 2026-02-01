'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { mapValues } from 'lodash-es';
import { Money } from 'ts-money';
import { LoadingOverlay, Stack, Text } from '@mantine/core';
import { modals } from '@mantine/modals';
import { notifications } from '@mantine/notifications';
import {
  DnwStepper,
  FormControls,
  FormHeader,
  StepData,
} from '@/components/DnwStepper';
import { GeocodedAddress } from '@/components/fields/text/AddressInput/hooks/usePlacesAutocomplete';
import { useAuthClient } from '@/hooks/useAuthClient';
import { useRegistrationSync } from '@/hooks/useRegistrationSync';
import { StudentDto } from '@/lib/registration/interfaces';
import {
  DoorToDoorSettings,
  DoorToDoorStep,
} from './steps/DoorToDoorStep/DoorToDoorStep';
import { OrderSummaryStep } from './steps/OrderSummaryStep';
import { ParentInfoStep } from './steps/ParentInfoStep/ParentInfoStep';
import { PaymentPolicyStep } from './steps/PaymentPolicyStep';
import {
  ChildInfo,
  SchoolOption,
  StudentInfoStep,
} from './steps/StudentInfoStep/StudentInfoStep';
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
  // {
  //   label: 'Confirmation and Receipt',
  //   description: 'Review the confirmation and receipt',
  // },
];

/**
 * On clicking submit for the entire form:
 *
 * 1. validate the form, note any errors, show a warning with the errors and an option to fix them of contionue anyway
 * 2. proceed even with errors.
 *
 * for submit:
 * 1. mark the registration as submitted / locked
 * 2. send confirmation email
 *
 *
 *
 *
 */

// TODO(tzvipm): fix password to use magic link
// TODO(tzvipm): add forgot password flow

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
    termsAcceptedAt?: Date | null;
    paymentPolicyAcceptedAt?: Date | null;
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
  schoolYear: number;
  depositPerChildUnits: number;
}

export function RegistrationForm({
  initialData,
  schools,
  routeOptionsBySchool,
  currentStep = RegFormStep.ParentInfo,
  termsContent,
  schoolYear,
  depositPerChildUnits,
}: RegistrationFormProps) {
  const router = useRouter();
  const [active, setActive] = useState(currentStep);
  const { syncAndNavigate } = useRegistrationSync();
  const authClient = useAuthClient();
  const [userEmail, setUserEmail] = useState<string>('');

  // Sync local state with route parameter changes
  useEffect(() => {
    setActive(currentStep);
  }, [currentStep]);

  // Get user email
  useEffect(() => {
    if (authClient) {
      authClient.getUser().then((user) => {
        if (user?.email) {
          setUserEmail(user.email);
        }
      });
    }
  }, [authClient]);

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

  const [childrenInfo, setChildrenInfo] = useState<ChildInfo[]>(() => {
    const mappedStudents =
      initialData?.students?.map((student) => ({
        name: student.name || '',
        age: student.age,
        grade: student.grade,
        school_id: student.schoolId,
        route_option_id: student.routeOptionId,
        door_to_door_selected: student.requestedDoorToDoor,
        door_to_door_pickup_address: student.doorToDoorPickupAddress,
        preferred_stops: student.preferredStops || {},
      })) || [];

    // Ensure there's always at least one child
    if (mappedStudents.length === 0) {
      return [
        {
          name: '',
          age: undefined,
          grade: undefined,
          school_id: undefined,
          route_option_id: undefined,
          door_to_door_selected: undefined,
          door_to_door_pickup_address: undefined,
          preferred_stops: {},
        },
      ];
    }

    return mappedStudents;
  });

  const [doorToDoorSettings, setDoorToDoorSettings] =
    useState<DoorToDoorSettings>(() => {
      // Build door-to-door settings from student data
      // Using requestedDoorToDoor since that's what comes from the database
      const settings: DoorToDoorSettings = {};
      if (initialData?.students) {
        (initialData.students || []).forEach((student) => {
          if (student.routeOptionId && student.requestedDoorToDoor) {
            settings[student.routeOptionId] = true;
          }
        });
      }
      return settings;
    });

  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasAgreedToTerms, setHasAgreedToTerms] = useState(
    !!initialData?.termsAcceptedAt,
  );
  const [hasAcknowledgedPaymentPolicy, setHasAcknowledgedPaymentPolicy] =
    useState(!!initialData?.paymentPolicyAcceptedAt);

  // Navigation functions
  // const navigateToStep = (stepNumber: number) => {
  //   const stepName = STEP_NUMBER_TO_NAME[stepNumber];
  //   if (stepName) {
  //     router.push(`/portal/register/${stepName}`, { scroll: false });
  //   }
  // };

  const buildSyncData = () => {
    // Merge door-to-door settings into student objects
    const studentsWithDoorToDoor = childrenInfo.map((student) => ({
      ...student,
      door_to_door_selected: student.route_option_id
        ? doorToDoorSettings[student.route_option_id] || false
        : false,
    }));

    return {
      parentInfo: {
        ...parentInfo,
        email: userEmail || parentInfo.email,
      },
      students: studentsWithDoorToDoor,
      doorToDoorSettings,
      hasAgreedToTerms,
      hasAcknowledgedPaymentPolicy,
    };
  };

  const handleNext = async () => {
    const nextStep = active + 1;
    const nextStepName = STEP_NUMBER_TO_NAME[nextStep];

    // Special confirmation for StudentInfo step
    if (active === RegFormStep.StudentInfo && childrenInfo.length > 0) {
      const studentNames = childrenInfo
        .map((s: ChildInfo) => s.name || 'Unnamed student')
        .join(', ');

      modals.openConfirmModal({
        title: 'Confirm Student Information',
        centered: true,
        children: (
          <Stack gap="md">
            <Text>
              You have entered the following student
              {childrenInfo.length > 1 ? 's' : ''}:
            </Text>
            <Text fw={600}>{studentNames}</Text>
            <Text size="sm" c="dimmed">
              Is this information correct? You can go back to add more students
              or edit existing ones.
            </Text>
          </Stack>
        ),
        labels: {
          confirm: 'Yes, continue',
          cancel: 'Go back and add/edit',
        },
        confirmProps: { color: 'schoolBusYellow' },
        onConfirm: async () => {
          // Proceed with navigation
          if (nextStepName) {
            window.scrollTo({ top: 0, behavior: 'smooth' });
            await new Promise((resolve) => setTimeout(resolve, 100));
            setIsLoading(true);
            try {
              await syncAndNavigate(
                buildSyncData(),
                `/portal/register/${nextStepName}`,
              );
              setActive(nextStep);
            } finally {
              setIsLoading(false);
            }
          }
        },
      });
      return;
    }

    // Regular flow for other steps
    if (nextStepName) {
      // Smooth scroll to top
      window.scrollTo({ top: 0, behavior: 'smooth' });

      // Small delay to let the scroll animation start
      await new Promise((resolve) => setTimeout(resolve, 100));

      setIsLoading(true);
      try {
        // Sync data before navigating
        await syncAndNavigate(
          buildSyncData(),
          `/portal/register/${nextStepName}`,
        );
        setActive(nextStep);
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleSubmit = async () => {
    // Show confirmation dialog
    modals.openConfirmModal({
      title: 'Submit Registration',
      centered: true,
      children: (
        <Stack gap="md">
          <p>Are you sure you want to submit this registration form?</p>
          <p style={{ fontWeight: 'bold' }}>
            Please note: Once submitted, you cannot make changes online. Any
            modifications will need to be made by contacting the office
            directly.
          </p>
        </Stack>
      ),
      labels: {
        confirm: 'Yes, Submit Registration',
        cancel: "No, I'm not ready",
      },
      confirmProps: { color: 'schoolBusYellow' },
      onConfirm: async () => {
        setIsSubmitting(true);
        try {
          const response = await fetch('/api/registration/submit', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              schoolYear,
            }),
          });

          if (!response.ok) {
            const errorText = await response.text();
            throw new Error(errorText || 'Failed to submit registration form');
          }

          const result = await response.json();

          // Show success notification
          notifications.show({
            title: 'Success!',
            message: 'Your registration has been submitted successfully.',
            color: 'green',
          });

          // Navigate to confirmation page
          await router.push('/portal/register/confirmation');

          return { success: true, data: result };
        } catch (error) {
          console.error('Failed to submit registration form:', error);

          // Show user-friendly error notification
          notifications.show({
            title: 'Submit Error',
            message:
              'The registration form failed to submit. Please try again, or if the issue persists, then email us at office@dnwbus.com',
            color: 'yellow',
          });

          return {
            success: false,
            error: error instanceof Error ? error.message : 'Unknown error',
          };
        } finally {
          setIsSubmitting(false);
        }
      },
    });
  };

  const handleTermsAgreement = () => {
    setHasAgreedToTerms(true);
  };

  const handlePrevious = async () => {
    const prevStep = active - 1;
    const prevStepName = STEP_NUMBER_TO_NAME[prevStep];

    if (prevStepName) {
      // Smooth scroll to top
      window.scrollTo({ top: 0, behavior: 'smooth' });

      // Small delay to let the scroll animation start
      await new Promise((resolve) => setTimeout(resolve, 100));

      setIsLoading(true);
      try {
        // Sync data before navigating back
        await syncAndNavigate(
          buildSyncData(),
          `/portal/register/${prevStepName}`,
        );
        setActive(prevStep);
      } finally {
        setIsLoading(false);
      }
    }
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
  const header = (
    <Stack>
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
    </Stack>
  );

  const body = (() => {
    switch (active) {
      case RegFormStep.ParentInfo:
        return <ParentInfoStep value={parentInfo} onChange={setParentInfo} />;
      case RegFormStep.StudentInfo:
        return (
          <StudentInfoStep
            value={childrenInfo}
            onChange={setChildrenInfo}
            schools={schools}
            routeOptionsBySchool={formattedRouteOptionsBySchool}
          />
        );
      case RegFormStep.DoorToDoor:
        return (
          <DoorToDoorStep
            students={childrenInfo}
            schools={schools}
            routeOptions={Object.values(formattedRouteOptionsBySchool).flatMap(
              (opts) => opts,
            )}
            value={doorToDoorSettings}
            onChange={setDoorToDoorSettings}
          />
        );
      case RegFormStep.TermsAndConditions:
        return (
          <TermsAndConditionsStep
            onAgree={handleTermsAgreement}
            hasAgreedToTerms={hasAgreedToTerms}
            isLoading={isLoading}
            termsContent={termsContent}
          />
        );
      case RegFormStep.PaymentPolicy:
        return (
          <PaymentPolicyStep
            acknowledged={hasAcknowledgedPaymentPolicy}
            onAcknowledgeChange={setHasAcknowledgedPaymentPolicy}
            depositPerChildUnits={depositPerChildUnits}
          />
        );
      case RegFormStep.OrderSummary:
        return (
          <OrderSummaryStep
            parentInfo={parentInfo}
            students={childrenInfo}
            schools={schools}
            routeOptions={Object.values(formattedRouteOptionsBySchool).flatMap(
              (opts) => opts,
            )}
            doorToDoorSettings={doorToDoorSettings}
          />
        );
    }
  })();

  const footer = (
    <FormControls
      steps={STEP_DATA}
      currentStep={active}
      onNext={handleNext}
      onPrevious={handlePrevious}
      onSubmit={handleSubmit}
      isNextDisabled={
        (active === RegFormStep.TermsAndConditions && !hasAgreedToTerms) ||
        (active === RegFormStep.PaymentPolicy && !hasAcknowledgedPaymentPolicy)
      }
      isSubmitting={isSubmitting}
    />
  );

  return (
    <Stack p="md" h="100%" align="space-between" pos="relative">
      <LoadingOverlay
        visible={isLoading}
        zIndex={1000}
        overlayProps={{ radius: 'sm', blur: 2 }}
        loaderProps={{ color: 'schoolBusYellow', type: 'bars' }}
      />
      {header}
      {body}
      {footer}
    </Stack>
  );
}
