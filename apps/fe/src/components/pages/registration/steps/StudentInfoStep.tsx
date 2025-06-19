import React, { Dispatch, SetStateAction } from 'react';
import { Button, Stack } from '@mantine/core';
import { Money } from 'ts-money';
import { StudentGrade } from '@/lib/registration/interfaces';
import { ChildRegistration } from './ChildRegistration';

export interface ChildInfo {
  name: string;
  grade?: StudentGrade;
  age?: number;
  school_id?: number;
  route_option_id?: number;
  door_to_door_selected?: boolean;
  door_to_door_address?: string;
  door_to_door_use_different_address?: boolean;
  door_to_door_special_instructions?: string;
}

export interface SchoolOption {
  id: number;
  name: string;
  code: string;
  type: string;
  disclaimer?: string;
}

export interface RouteOption {
  id: number;
  name: string;
  price: Money;
  is_door_to_door_offered: boolean;
  door_to_door_price_per_family_units: number | null;
  door_to_door_price_per_student_units: number | null;
}

interface StudentInfoStepProps {
  value: ChildInfo[];
  onChange: Dispatch<SetStateAction<ChildInfo[]>>;
  schools: SchoolOption[];
  routeOptionsBySchool: Record<number, RouteOption[]>;
  parentAddress?: string;
}

export function StudentInfoStep({
  value,
  onChange,
  schools,
  routeOptionsBySchool,
  parentAddress,
}: StudentInfoStepProps) {
  const handleChildChange = (idx: number, child: Partial<ChildInfo>) => {
    onChange((prev) =>
      prev.map((c, i) => (i === idx ? { ...c, ...child } : c)),
    );
  };

  const handleAddChild = () => {
    onChange((prev) => [...prev, { name: '' }]);
  };

  const handleRemoveChild = (idx: number) => {
    onChange((prev) => prev.filter((_, i) => i !== idx));
  };

  return (
    <Stack>
      {value.map((child, idx) => {
        const routeOptions = child.school_id
          ? routeOptionsBySchool[child.school_id]
          : [];

        return (
          <ChildRegistration
            key={idx}
            childNumber={idx + 1}
            childInfo={child}
            schools={schools}
            routeOptions={routeOptions}
            parentAddress={parentAddress}
            onChildChange={(changes) => handleChildChange(idx, changes)}
            onRemove={value.length > 1 ? () => handleRemoveChild(idx) : undefined}
            showRemoveButton={value.length > 1}
          />
        );
      })}
      <Button
        onClick={handleAddChild}
        variant="outline"
        color="schoolBusYellow"
      >
        Add another child
      </Button>
    </Stack>
  );
}
