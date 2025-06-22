import React, { useState, useEffect } from 'react';
import { Box, Text, Button, Group, Stack } from '@mantine/core';
import { MdDirectionsBus } from 'react-icons/md';
import { IoCheckmark } from 'react-icons/io5';
import classes from './DnwStepper.module.css';
import { clsx } from 'clsx';

export interface StepData {
  label: string;
  description?: string;
}

export interface DnwStepperProps {
  steps: StepData[];
  currentStep: number;
  title?: string;
  subtitle?: string;
  onNext?: () => void;
  onPrevious?: () => void;
  nextLabel?: string;
  previousLabel?: string;
  isNextDisabled?: boolean;
  isPreviousDisabled?: boolean;
  showNavigation?: boolean;
  showStepLabels?: boolean;
  className?: string;
}

export const DnwStepper: React.FC<DnwStepperProps> = ({
  steps,
  currentStep,
  title = "School Bus Registration",
  subtitle = "Follow the steps to complete your registration.",
  onNext,
  onPrevious,
  nextLabel = "Next",
  previousLabel = "Back",
  isNextDisabled = false,
  isPreviousDisabled = false,
  showNavigation = true,
  showStepLabels = true,
  className,
}) => {
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [displayStepData, setDisplayStepData] = useState({
    current: steps[currentStep],
    previous: steps[currentStep - 1],
    next: steps[currentStep + 1],
  });

  const totalSteps = steps.length;
  const progressPercentage = totalSteps > 0 ? ((currentStep) / (totalSteps - 1)) * 100 : 0;

  // Handle step transition animations
  useEffect(() => {
    if (displayStepData.current?.label !== steps[currentStep]?.label) {
      setIsTransitioning(true);

      const timer = setTimeout(() => {
        setDisplayStepData({
          current: steps[currentStep],
          previous: steps[currentStep - 1],
          next: steps[currentStep + 1],
        });

        setTimeout(() => {
          setIsTransitioning(false);
        }, 50);
      }, 150);

      return () => clearTimeout(timer);
    }
  }, [currentStep, steps, displayStepData.current?.label]);

  return (
    <Box px="xl" className={classes.stepperContainer}>
      {/* Progress Bar */}
      <Box className={classes.progressBarContainer}>
        {/* Progress Line Background */}
        <Box className={classes.progressBar}>
          {/* Progress Fill */}
          <Box
            className={classes.progressBarFill}
            style={{ width: `${Math.max(0, Math.min(100, progressPercentage))}%` }}
          />
        </Box>

        {/* Step Dots */}
        <Box className={classes.dotsContainer}>
          {steps.map((_, index) => {
            const distance = Math.abs(index - currentStep);
            const isFirstOrLast = index === 0 || index === totalSteps - 1;
            const isCurrent = index === currentStep;
            const isAdjacent = distance === 1;
            const isTwoAway = distance === 2;
            const isDistant = distance >= 3;
            const leftPosition = totalSteps > 1 ? (index / (totalSteps - 1)) * 100 : 50;

            // Calculate checkmark size based on exponential scale
            const getCheckmarkSize = () => {
              if (isCurrent) return 15;
              if (isAdjacent) return 10;
              if (isTwoAway) return 7;
              if (isFirstOrLast) return 8;
              return 6;
            };

            return (
              <Box
                key={index}
                className={clsx(classes.stepDot, {
                  [classes.completed]: index < currentStep,
                  [classes.current]: isCurrent,
                  [classes.future]: index > currentStep,
                  [classes.adjacent]: isAdjacent && !isFirstOrLast,
                  [classes.twoAway]: isTwoAway && !isFirstOrLast,
                  [classes.distant]: isDistant && !isFirstOrLast,
                  [classes.firstLast]: isFirstOrLast && !isCurrent,
                })}
                style={{
                  left: `${leftPosition}%`,
                  transform: `translateX(-50%) translateY(-50%)`,
                }}
              >
                {index < currentStep && (
                  <IoCheckmark
                    size={getCheckmarkSize()}
                    color="white"
                  />
                )}
              </Box>
            );
          })}
        </Box>

        {/* Bus Icon */}
        <MdDirectionsBus
          className={classes.busIcon}
          style={{ left: `${Math.max(0, Math.min(100, progressPercentage))}%` }}
          size={96}
        />
      </Box>

      {/* Current Step Info */}
      <Text
        className={clsx(classes.stepInfo, {
          [classes.fading]: isTransitioning,
          [classes.visible]: !isTransitioning,
        })}
        size="xs"
        fw={600}
      >
        Step {currentStep + 1} of {totalSteps}: {displayStepData.current?.label}
      </Text>
    </Box>
  );
}; 