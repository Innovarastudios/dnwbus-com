'use client';

import { useState } from 'react';
import {
  ParentRegistrationForm,
  RegistrationPhase,
  type FormData,
} from './ParentRegistrationForm';
import { Phase1ParentInfo } from './Phase1ParentInfo';
import { Phase2ChildrenInfo } from './Phase2ChildrenInfo';
import { Phase3Confirmation } from './Phase3Confirmation';

export interface ParentRegistrationProps {
  onSubmit: (data: FormData) => Promise<void>;
  schools: { value: string; label: string }[];
  routes: { [schoolId: string]: { value: string; label: string }[] };
  pricing: { [routeId: string]: number };
}

interface PhaseState {
  render: (props: {
    formData: Partial<FormData>;
    schools: { value: string; label: string }[];
    routes: { [schoolId: string]: { value: string; label: string }[] };
    pricing: { [routeId: string]: number };
    onAddChild: () => void;
    onRemoveChild: (childId: string) => void;
  }) => React.ReactNode;
  buttonText: string;
  onBack?: (setPhase: (phase: RegistrationPhase) => void) => void;
  onNext: (
    data: FormData,
    {
      setPhase,
      setFormData,
      onSubmit,
    }: {
      setPhase: (phase: RegistrationPhase) => void;
      setFormData: (data: Partial<FormData>) => void;
      onSubmit: (data: FormData) => Promise<void>;
    },
  ) => Promise<void>;
}

const PHASE_STATES: Record<RegistrationPhase, PhaseState> = {
  [RegistrationPhase.PARENT_INFO]: {
    render: () => <Phase1ParentInfo />,
    buttonText: 'Next',
    onNext: async (data, { setPhase, setFormData }) => {
      setFormData(data);
      setPhase(RegistrationPhase.CHILDREN_INFO);
    },
  },
  [RegistrationPhase.CHILDREN_INFO]: {
    render: ({ formData, schools, routes, onAddChild, onRemoveChild }) => (
      <Phase2ChildrenInfo
        formData={formData}
        schools={schools}
        routes={routes}
        onAddChild={onAddChild}
        onRemoveChild={onRemoveChild}
      />
    ),
    buttonText: 'Next',
    onBack: (setPhase) => setPhase(RegistrationPhase.PARENT_INFO),
    onNext: async (data, { setPhase, setFormData }) => {
      setFormData(data);
      setPhase(RegistrationPhase.CONFIRMATION);
    },
  },
  [RegistrationPhase.CONFIRMATION]: {
    render: ({ formData, schools, routes, pricing }) => (
      <Phase3Confirmation
        formData={formData}
        schools={schools}
        routes={routes}
        pricing={pricing}
      />
    ),
    buttonText: 'Submit Registration',
    onBack: (setPhase) => setPhase(RegistrationPhase.CHILDREN_INFO),
    onNext: async (data, { onSubmit }) => {
      await onSubmit(data);
    },
  },
};

export const ParentRegistration = ({
  onSubmit,
  schools,
  routes,
  pricing,
}: ParentRegistrationProps) => {
  const [phase, setPhase] = useState<RegistrationPhase>(
    RegistrationPhase.PARENT_INFO,
  );
  const [formData, setFormData] = useState<Partial<FormData>>({
    children: [{ id: '1', name: '', school: '', route: '' }],
  });

  const handleAddChild = () => {
    setFormData((prev: Partial<FormData>) => ({
      ...prev,
      children: [
        ...(prev.children || []),
        { id: String(Date.now()), name: '', school: '', route: '' },
      ],
    }));
  };

  const handleRemoveChild = (childId: string) => {
    setFormData((prev: Partial<FormData>) => ({
      ...prev,
      children:
        prev.children?.filter(
          (child: { id: string }) => child.id !== childId,
        ) || [],
    }));
  };

  const currentPhase = PHASE_STATES[phase];

  const handleFormSubmit = async (data: FormData) => {
    await currentPhase.onNext(data, { setPhase, setFormData, onSubmit });
  };

  const handleBack = () => {
    currentPhase.onBack?.(setPhase);
  };

  return (
    <ParentRegistrationForm
      onBack={currentPhase.onBack ? handleBack : undefined}
      buttonText={currentPhase.buttonText}
      onFormSubmit={handleFormSubmit}
      initialValues={formData}
    >
      {currentPhase.render({
        formData,
        schools,
        routes,
        pricing,
        onAddChild: handleAddChild,
        onRemoveChild: handleRemoveChild,
      })}
    </ParentRegistrationForm>
  );
};
