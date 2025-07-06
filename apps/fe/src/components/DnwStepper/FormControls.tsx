import React from 'react';
import { clsx } from 'clsx';
import { Box, Button, Group, Stack, Text } from '@mantine/core';
import { StepData } from './DnwStepper';
import classes from './DnwStepper.module.css';

export interface FormControlsProps {
  steps: StepData[];
  currentStep: number;
  onNext?: () => void;
  onSubmit?: () => void;
  onPrevious?: () => void;
  nextLabel?: string;
  previousLabel?: string;
  submitLabel?: string;
  isNextDisabled?: boolean;
  isPreviousDisabled?: boolean;
  showNavigation?: boolean;
  showStepLabels?: boolean;
  isTransitioning?: boolean;
  isSubmitting?: boolean;
  displayStepData?: {
    previous?: StepData;
    next?: StepData;
  };
}

export const FormControls: React.FC<FormControlsProps> = ({
  steps,
  currentStep,
  onNext,
  onPrevious,
  onSubmit,
  nextLabel = 'Next',
  previousLabel = 'Back',
  submitLabel = 'Submit',
  isNextDisabled = false,
  isPreviousDisabled = false,
  showNavigation = true,
  showStepLabels = true,
  isTransitioning = false,
  isSubmitting = false,
  displayStepData = {
    previous: steps[currentStep - 1],
    next: steps[currentStep + 1],
  },
}) => {
  const totalSteps = steps.length;

  const isFinalStep = currentStep === totalSteps - 1;

  return (
    <Stack gap="xs">
      {/* Step Navigation Labels */}
      {showStepLabels && (displayStepData.previous || displayStepData.next) && (
        <Group justify="space-between" className={classes.stepLabels}>
          <Box className={classes.stepLabel}>
            {displayStepData.previous && (
              <>
                <Text size="xs" c="dimmed">
                  Previous
                </Text>
                <Text
                  size="sm"
                  fw={500}
                  className={clsx(classes.stepLabelText, {
                    [classes.fading]: isTransitioning,
                    [classes.visible]: !isTransitioning,
                  })}
                >
                  {displayStepData.previous.label}
                </Text>
              </>
            )}
          </Box>
          <Box className={clsx(classes.stepLabel, classes.stepLabelNext)}>
            {displayStepData.next && (
              <>
                <Text size="xs" c="dimmed">
                  Next
                </Text>
                <Text
                  size="sm"
                  fw={500}
                  className={clsx(classes.stepLabelText, {
                    [classes.fading]: isTransitioning,
                    [classes.visible]: !isTransitioning,
                  })}
                >
                  {displayStepData.next.label}
                </Text>
              </>
            )}
          </Box>
        </Group>
      )}

      {/* Navigation Buttons */}
      {showNavigation && (
        <Group justify="space-between" className={classes.navigationButtons}>
          <Button
            variant="default"
            onClick={onPrevious}
            disabled={isPreviousDisabled || currentStep === 0}
            size="md"
          >
            {previousLabel}
          </Button>
          <Button
            color="schoolBusYellow"
            onClick={isFinalStep ? onSubmit : onNext}
            disabled={isNextDisabled || (isFinalStep && isSubmitting)}
            loading={isFinalStep && isSubmitting}
            size="md"
          >
            {isFinalStep ? submitLabel : nextLabel}
          </Button>
        </Group>
      )}
    </Stack>
  );
};
