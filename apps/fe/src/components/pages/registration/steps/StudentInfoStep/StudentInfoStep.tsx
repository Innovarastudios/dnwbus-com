import { Dispatch, SetStateAction, useEffect, useRef, useState } from 'react';
import type { EmblaCarouselType } from 'embla-carousel';
import { TbCirclePlus } from 'react-icons/tb';
import { Money } from 'ts-money';
import { Carousel } from '@mantine/carousel';
import { Button, Stack } from '@mantine/core';
import { modals } from '@mantine/modals';
import { DnwTitle } from '@/components/DnwTitle';
import { StudentGrade } from '@/lib/registration/interfaces';
import { ChildInfoView } from './components/ChildInfoView';
import { StudentInfoCard } from './components/StudentInfoCard';
import classes from './StudentInfoStep.module.css';

export interface ChildInfo {
  name: string;
  grade?: StudentGrade;
  age?: number;
  school_id?: number;
  route_option_id?: number;
  door_to_door_selected?: boolean;
  door_to_door_pickup_address?: string;
  preferred_stops?: Record<number, number>; // Map of route_run_id to stop_id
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
}

export function StudentInfoStep({
  value,
  onChange,
  schools,
  routeOptionsBySchool,
}: StudentInfoStepProps) {
  const [activeChild, setActiveChild] = useState<number | null>(0);
  const [embla, setEmbla] = useState<EmblaCarouselType | null>(null);
  const prevLengthRef = useRef(value.length);

  // Auto-scroll to new child when added
  useEffect(() => {
    if (value.length > prevLengthRef.current && embla) {
      // New child was added, scroll to the last slide
      const lastIndex = value.length - 1;
      embla.scrollTo(lastIndex);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setActiveChild(lastIndex);
    }
    prevLengthRef.current = value.length;
  }, [value.length, embla]);

  // Sync active child with carousel slide
  useEffect(() => {
    if (embla) {
      embla.on('select', () => {
        setActiveChild(embla.selectedScrollSnap());
      });
    }
  }, [embla]);

  const handleChildChange = (idx: number, child: Partial<ChildInfo>) => {
    onChange((prev) =>
      prev.map((c, i) => (i === idx ? { ...c, ...child } : c)),
    );
  };

  const handleAddChild = () => {
    onChange((prev) => [
      ...prev,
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
    ]);
  };

  const handleSlideClick = (idx: number) => {
    setActiveChild(idx);
    embla?.scrollTo(idx);
  };

  const handleRemoveChild = (idx: number) => {
    const child = value[idx];
    modals.openConfirmModal({
      title: 'Remove Student',
      centered: true,
      children: `Are you sure you want to remove ${child.name || 'this student'} from your registration?`,
      labels: {
        confirm: 'Remove',
        cancel: 'Cancel',
      },
      confirmProps: { color: 'red' },
      onConfirm: () => {
        onChange((prev) => prev.filter((_, i) => i !== idx));
      },
    });
  };

  const child = activeChild !== null ? value[activeChild] : null;
  const routeOptions = child?.school_id
    ? routeOptionsBySchool[child.school_id]
    : [];
  const school = schools.find((s) => s.id === child?.school_id);
  const routeOption = routeOptions?.find(
    (r) => r.id === child?.route_option_id,
  );

  return (
    <Stack gap="md">
      <ChildInfoView
        length={value.length}
        school={school}
        routeOption={routeOption}
        routeOptions={routeOptions}
        handleChildChange={handleChildChange}
        handleRemoveChild={handleRemoveChild}
        schools={schools}
        routeOptionsBySchool={routeOptionsBySchool}
        child={child ?? { name: '' }}
        idx={activeChild ?? 0}
        key={`${activeChild ?? '-1'}-${value.length}`}
      />
      {/* added students */}
      <Stack>
        <DnwTitle order={3}>Added Students ({value.length})</DnwTitle>
        {/* carousel of StudentInfoCard */}
        <Carousel
          getEmblaApi={setEmbla}
          withControls={false}
          withIndicators
          classNames={{
            indicator: classes.stepIndicator,
          }}
          styles={{
            indicators: {
              bottom: -30,
              gap: 8,
            },
            indicator: {
              width: 10,
              height: 10,
              borderRadius: '50%',
              backgroundColor: '#e5e2d9',
              border: 'none',
            },
          }}
          mb={30}
        >
          {value.map((child, idx) => {
            const school = schools.find((s) => s.id === child.school_id);
            const isActive = activeChild === idx;
            return (
              <Carousel.Slide key={idx}>
                <div
                  onClick={() => handleSlideClick(idx)}
                  style={{
                    cursor: 'pointer',
                    border: `3px solid ${isActive ? '#edb12a' : 'transparent'}`,
                    borderRadius: '8px',
                    padding: '4px',
                    transition: 'border-color 0.2s ease',
                  }}
                >
                  <StudentInfoCard
                    name={child.name}
                    age={child.age}
                    grade={child.grade}
                    schoolName={school?.name}
                    onDelete={() => handleRemoveChild(idx)}
                  />
                </div>
              </Carousel.Slide>
            );
          })}
        </Carousel>
      </Stack>
      <Button
        onClick={handleAddChild}
        variant="outline"
        color="schoolBusYellow"
        leftSection={<TbCirclePlus />}
      >
        Add another student
      </Button>
    </Stack>
  );
}
