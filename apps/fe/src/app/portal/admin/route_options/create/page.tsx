'use client';

import { Checkbox, ScrollArea, Stack, TextInput } from '@mantine/core';
import { Create } from '@/components/admin';
import { MoneyInput } from '@/components/fields';
import { useForm } from '@/hooks/admin';

interface RouteOptionFormValues {
  name: string;
  price_units: number;
  is_door_to_door_offered: boolean;
  doorToDoorBasePriceFirstChildUnits: number | null;
  doorToDoorAdditionalChildrenUnits: number | null;
  [key: string]: unknown; // Index signature for Record compatibility
}

interface RouteOptionDatabaseValues {
  name: string;
  price_units: number;
  is_door_to_door_offered: boolean;
  door_to_door_price_per_family_units: number | null;
  door_to_door_price_per_student_units: number | null;
  [key: string]: unknown; // Index signature for Record compatibility
}

// Transform admin form values to database format
const transformFormToDatabase = (
  values: RouteOptionFormValues,
): RouteOptionDatabaseValues => {
  const {
    doorToDoorBasePriceFirstChildUnits,
    doorToDoorAdditionalChildrenUnits,
    ...rest
  } = values;

  // Calculate database values from admin values
  const studentPrice = doorToDoorAdditionalChildrenUnits || 0;
  const basePrice = doorToDoorBasePriceFirstChildUnits || 0;
  const familyPrice = basePrice - studentPrice;

  return {
    ...rest,
    // Database stores family base (no children) + per child separately
    door_to_door_price_per_family_units: familyPrice > 0 ? familyPrice : null,
    door_to_door_price_per_student_units:
      studentPrice > 0 ? studentPrice : null,
  };
};

export default function RouteOptionCreate() {
  const { saveButtonProps, getInputProps, values } = useForm({
    initialValues: {
      name: '',
      price_units: 0,
      is_door_to_door_offered: true,
      doorToDoorBasePriceFirstChildUnits: null,
      doorToDoorAdditionalChildrenUnits: null,
    },
    transformValues: transformFormToDatabase,
  });

  return (
    <ScrollArea>
      <Create saveButtonProps={saveButtonProps}>
        <form>
          <Stack>
            <TextInput
              id="name"
              label="Name"
              placeholder="Route option name"
              {...getInputProps('name')}
            />
            <MoneyInput
              id="price_units"
              label="Base Price"
              placeholder="0.00"
              {...getInputProps('price_units')}
            />
            <Checkbox
              id="is_door_to_door_offered"
              label="Offer Door-to-Door Service"
              {...getInputProps('is_door_to_door_offered')}
            />
            {values.is_door_to_door_offered && (
              <>
                <MoneyInput
                  id="doorToDoorBasePriceFirstChildUnits"
                  label="Door-to-Door Base Price (First Child)"
                  description="Total door-to-door fee for the first child in a family"
                  placeholder="0.00"
                  {...getInputProps('doorToDoorBasePriceFirstChildUnits')}
                />
                <MoneyInput
                  id="doorToDoorAdditionalChildrenUnits"
                  label="Door-to-Door Price (Additional Children)"
                  description="Fee for each additional child in the same family"
                  placeholder="0.00"
                  {...getInputProps('doorToDoorAdditionalChildrenUnits')}
                />
              </>
            )}
          </Stack>
        </form>
      </Create>
    </ScrollArea>
  );
}
