import type { Meta, StoryObj } from '@storybook/react';
import { useState, useEffect } from 'react';
import { Stack } from '@mantine/core';
import { DnwStepper } from './DnwStepper';
import { DnwProgress } from './DnwProgress';
import { FormHeader } from './FormHeader';
import { FormControls } from './FormControls';

const meta = {
  title: 'Components/DnwStepper',
  component: DnwStepper,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    currentStep: {
      control: { type: 'number', min: 0, max: 9 },
    },
    showNavigation: {
      control: 'boolean',
    },
    showStepLabels: {
      control: 'boolean',
    },
    isNextDisabled: {
      control: 'boolean',
    },
    isPreviousDisabled: {
      control: 'boolean',
    },
  },
} satisfies Meta<typeof DnwStepper>;

export default meta;
type Story = StoryObj<typeof meta>;

const registrationSteps = [
  { label: 'Parent Information', description: 'Basic parent/guardian details' },
  { label: 'Student Information', description: 'Student details and school info' },
  { label: 'Pickup/Dropoff', description: 'Transportation preferences' },
  { label: 'Emergency Contact', description: 'Emergency contact information' },
  { label: 'Medical Information', description: 'Medical conditions and medications' },
  { label: 'Route Selection', description: 'Choose your bus route' },
  { label: 'Payment Information', description: 'Billing and payment details' },
  { label: 'Document Upload', description: 'Upload required documents' },
  { label: 'Review', description: 'Review all information' },
  { label: 'Confirmation', description: 'Complete registration' },
];

// Interactive wrapper component for stories with state management
const InteractiveStepper = ({ initialStep = 0, ...props }: { initialStep?: number; [key: string]: any }) => {
  const [currentStep, setCurrentStep] = useState(initialStep);
  
  const handleNext = () => {
    if (currentStep < registrationSteps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
    props.onNext?.();
  };
  
  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
    props.onPrevious?.();
  };
  
  return (
    <DnwStepper
      {...props}
      currentStep={currentStep}
      onNext={handleNext}
      onPrevious={handlePrevious}
      isPreviousDisabled={currentStep === 0}
      isNextDisabled={currentStep === registrationSteps.length - 1}
    />
  );
};

export const Default: Story = {
  render: (args) => (
    <InteractiveStepper
      {...args}
      initialStep={2}
      steps={registrationSteps}
      onNext={() => console.log('Next clicked')}
      onPrevious={() => console.log('Previous clicked')}
    />
  ),
};

export const FirstStep: Story = {
  render: (args) => (
    <InteractiveStepper
      {...args}
      initialStep={0}
      steps={registrationSteps}
      onNext={() => console.log('Next clicked')}
      onPrevious={() => console.log('Previous clicked')}
    />
  ),
};

export const MiddleStep: Story = {
  render: (args) => (
    <InteractiveStepper
      {...args}
      initialStep={4}
      steps={registrationSteps}
      onNext={() => console.log('Next clicked')}
      onPrevious={() => console.log('Previous clicked')}
    />
  ),
};

export const LastStep: Story = {
  render: (args) => (
    <InteractiveStepper
      {...args}
      initialStep={9}
      steps={registrationSteps}
      onNext={() => console.log('Next clicked')}
      onPrevious={() => console.log('Previous clicked')}
    />
  ),
};

export const NoNavigation: Story = {
  args: {
    steps: registrationSteps,
    currentStep: 3,
    showNavigation: false,
  },
};

export const NoStepLabels: Story = {
  args: {
    steps: registrationSteps,
    currentStep: 5,
    showStepLabels: false,
    onNext: () => console.log('Next clicked'),
    onPrevious: () => console.log('Previous clicked'),
  },
};

export const CustomLabels: Story = {
  render: (args) => (
    <InteractiveStepper
      {...args}
      initialStep={6}
      steps={registrationSteps}
      title="Bus Route Registration"
      subtitle="Complete these steps to register for school bus transportation."
      nextLabel="Continue"
      previousLabel="Go Back"
      onNext={() => console.log('Continue clicked')}
      onPrevious={() => console.log('Go Back clicked')}
    />
  ),
};

export const DisabledButtons: Story = {
  render: (args) => {
    const [currentStep, setCurrentStep] = useState(3);
    
    const handleNext = () => {
      if (currentStep < registrationSteps.length - 1) {
        setCurrentStep(currentStep + 1);
      }
      console.log('Next clicked');
    };
    
    const handlePrevious = () => {
      if (currentStep > 0) {
        setCurrentStep(currentStep - 1);
      }
      console.log('Previous clicked');
    };
    
    return (
      <DnwStepper
        {...args}
        steps={registrationSteps}
        currentStep={currentStep}
        onNext={handleNext}
        onPrevious={handlePrevious}
        isNextDisabled={true} // Always disabled for this story
        isPreviousDisabled={currentStep === 0}
      />
    );
  },
};

// Interactive wrapper for few steps
const FewStepsWrapper = ({ ...props }) => {
  const fewSteps = [
    { label: 'Information', description: 'Enter your details' },
    { label: 'Review', description: 'Review your information' },
    { label: 'Complete', description: 'Finish registration' },
  ];
  
  const [currentStep, setCurrentStep] = useState(1);
  
  const handleNext = () => {
    if (currentStep < fewSteps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
    console.log('Next clicked');
  };
  
  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
    console.log('Previous clicked');
  };
  
  return (
    <DnwStepper
      {...props}
      steps={fewSteps}
      currentStep={currentStep}
      onNext={handleNext}
      onPrevious={handlePrevious}
      isPreviousDisabled={currentStep === 0}
      isNextDisabled={currentStep === fewSteps.length - 1}
    />
  );
};

export const FewSteps: Story = {
  render: (args) => <FewStepsWrapper {...args} />,
};

// New separated components stories
const InteractiveProgressForm = ({ initialStep = 0, ...props }) => {
  const [currentStep, setCurrentStep] = useState(initialStep);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [displayStepData, setDisplayStepData] = useState({
    current: registrationSteps[initialStep],
    previous: registrationSteps[initialStep - 1],
    next: registrationSteps[initialStep + 1],
  });

  // Handle step transition animations
  useEffect(() => {
    if (displayStepData.current?.label !== registrationSteps[currentStep]?.label) {
      setIsTransitioning(true);
      
      const timer = setTimeout(() => {
        setDisplayStepData({
          current: registrationSteps[currentStep],
          previous: registrationSteps[currentStep - 1],
          next: registrationSteps[currentStep + 1],
        });
        
        setTimeout(() => {
          setIsTransitioning(false);
        }, 50);
      }, 150);
      
      return () => clearTimeout(timer);
    }
  }, [currentStep, displayStepData.current?.label]);
  
  const handleNext = () => {
    if (currentStep < registrationSteps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
    props.onNext?.();
  };
  
  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
    props.onPrevious?.();
  };
  
  return (
    <Stack gap="md" align="center" style={{ maxWidth: '28rem', margin: '0 auto', padding: '1.5rem', backgroundColor: 'white', borderRadius: '0.75rem', boxShadow: '0 25px 50px -12px rgb(0 0 0 / 25%)' }}>
      <FormHeader {...props} />
      
      <DnwProgress
        steps={registrationSteps}
        currentStep={currentStep}
        isTransitioning={isTransitioning}
        displayStepData={displayStepData.current}
      />
      
      <FormControls
        steps={registrationSteps}
        currentStep={currentStep}
        onNext={handleNext}
        onPrevious={handlePrevious}
        isPreviousDisabled={currentStep === 0}
        isNextDisabled={currentStep === registrationSteps.length - 1}
        isTransitioning={isTransitioning}
        displayStepData={displayStepData}
        {...props}
      />
    </Stack>
  );
};

export const SeparatedComponents: Story = {
  render: (args) => (
    <InteractiveProgressForm
      {...args}
      initialStep={3}
      title="Separated Form Components"
      subtitle="FormHeader + DnwProgress + FormControls working together"
      onNext={() => console.log('Next clicked')}
      onPrevious={() => console.log('Previous clicked')}
    />
  ),
};

export const ProgressOnly: Story = {
  render: (args) => (
    <DnwProgress
      steps={registrationSteps}
      currentStep={5}
      displayStepData={registrationSteps[5]}
    />
  ),
};

export const HeaderOnly: Story = {
  render: (args) => (
    <FormHeader
      title="Custom Form Title"
      subtitle="This is just the header component by itself"
    />
  ),
}; 