import { Dispatch, SetStateAction } from 'react';
import {
  Button,
  Container,
  Grid,
  Group,
  Paper,
  Stack,
  Stepper,
  Title,
} from '@mantine/core';
import { GeocodedAddress } from '@/components/fields/text/AddressInput/hooks/usePlacesAutocomplete';
import { FinalReview } from '../steps/FinalReview';
import { ParentInfo } from '../steps/ParentInfoStep';
import { ReviewStep } from '../steps/ReviewStep';
import { ChildInfo, RouteOption, SchoolOption } from '../steps/StudentInfoStep';
import { TermsConsent } from '../TermsConsent';

interface ReviewPageProps {
  parentInfo: ParentInfo;
  childrenInfo: ChildInfo[];
  acknowledged: {
    terms: boolean;
    policies: boolean;
    payment: boolean;
  };
  onAcknowledge: (key: string, val: boolean) => void;
  finalReviewMode: boolean;
  billingAddress: string;
  billingAddressComponents: GeocodedAddress | null;
  useParentAddress: boolean;
  setBillingAddress: Dispatch<SetStateAction<string>>;
  setBillingAddressComponents: Dispatch<SetStateAction<GeocodedAddress | null>>;
  setUseParentAddress: Dispatch<SetStateAction<boolean>>;
  schools: SchoolOption[];
  routeOptionsBySchool: Record<number, RouteOption[]>;
  onNext: () => void;
  onBack: () => void;
  isLoading?: boolean;
}

export function ReviewPage({
  parentInfo,
  childrenInfo,
  acknowledged,
  onAcknowledge,
  finalReviewMode,
  billingAddress,
  billingAddressComponents,
  useParentAddress,
  setBillingAddress,
  setBillingAddressComponents,
  setUseParentAddress,
  schools,
  routeOptionsBySchool,
  onNext,
  onBack,
  isLoading = false,
}: ReviewPageProps) {
  const isAllAcknowledged = Object.values(acknowledged).every(Boolean);

  return (
    <Container size="xl">
      <Grid gutter="xl">
        <Grid.Col span={{ base: 12, md: 8 }}>
          <Stack>
            <Title order={1}>Registration</Title>
            <Stepper
              active={2}
              allowNextStepsSelect={false}
              onStepClick={() => {}}
            >
              <Stepper.Step label="Parent Information" />
              <Stepper.Step label="Student Information" />
              <Stepper.Step label="Review">
                {finalReviewMode ? (
                  <FinalReview
                    parentInfo={parentInfo as unknown as Record<string, unknown>}
                    childrenInfo={childrenInfo}
                    routeOptionsBySchool={routeOptionsBySchool}
                    billingAddress={billingAddress}
                    billingAddressComponents={billingAddressComponents}
                    useParentAddress={useParentAddress}
                    setUseParentAddress={setUseParentAddress}
                    setBillingAddress={setBillingAddress}
                    setBillingAddressComponents={setBillingAddressComponents}
                  />
                ) : (
                  <TermsConsent
                    acknowledged={acknowledged}
                    onAcknowledge={onAcknowledge}
                  />
                )}
              </Stepper.Step>
            </Stepper>
            <Group mt="md">
              <Button variant="default" onClick={onBack}>
                Back
              </Button>
              <Button
                onClick={onNext}
                disabled={!finalReviewMode && !isAllAcknowledged}
                variant={
                  !finalReviewMode && !isAllAcknowledged ? 'default' : 'filled'
                }
                loading={isLoading}
              >
                {finalReviewMode ? 'Submit' : 'Proceed to Payment'}
              </Button>
            </Group>
          </Stack>
        </Grid.Col>
        <Grid.Col
          span={{ base: 12, md: 4 }}
          style={{ alignSelf: 'flex-start' }}
        >
          <Paper p="md" shadow="xs" radius="md" withBorder>
            <ReviewStep
              childrenInfo={childrenInfo}
              schools={schools}
              routeOptionsBySchool={routeOptionsBySchool}
              hideTitle
            />
          </Paper>
        </Grid.Col>
      </Grid>
    </Container>
  );
}
