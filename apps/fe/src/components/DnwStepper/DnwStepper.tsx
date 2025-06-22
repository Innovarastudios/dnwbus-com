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
    <Box className={clsx(classes.container, className)}>
      <Stack gap="md" align="center">
        {/* Header */}
        <Stack gap={4} align="center">
          <Text className={classes.title} size="xl" fw={600}>
            {title}
          </Text>
          <Text className={classes.subtitle} size="sm" c="dimmed">
            {subtitle}
          </Text>
        </Stack>

        {/* Stepper Container */}
        <Box className={classes.stepperContainer}>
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

        {/* Step Navigation Labels */}
        {showStepLabels && (displayStepData.previous || displayStepData.next) && (
          <Group 
            justify="space-between" 
            className={classes.stepLabels}
          >
            <Box className={classes.stepLabel}>
              {displayStepData.previous && (
                <>
                  <Text size="xs" c="dimmed">Previous</Text>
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
                  <Text size="xs" c="dimmed">Next</Text>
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
              onClick={onNext}
              disabled={isNextDisabled || currentStep === totalSteps - 1}
              size="md"
            >
              {nextLabel}
            </Button>
          </Group>
        )}
      </Stack>
    </Box>
  );
}; 