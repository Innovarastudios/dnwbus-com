import { Flex, Modal, Select } from '@mantine/core';
import { useModalForm, useSelect } from '@/hooks/admin';
import { ID, IRouteOption } from '@/types/admin';
import { CreateButton, SaveButton } from '../buttons';

export interface AddSchoolRouteOptionModalProps {
  schoolId: ID;
}

export const AddSchoolRouteOptionModal = ({
  schoolId,
}: AddSchoolRouteOptionModalProps) => {
  const {
    getInputProps,
    saveButtonProps,
    modal: { show, close, title, visible },
  } = useModalForm({
    refineCoreProps: {
      resource: 'school_route_options',
      action: 'create',
    },
    initialValues: {
      school_id: schoolId,
      route_option_id: '',
    },
  });

  const { selectProps } = useSelect<IRouteOption>({
    resource: 'route_options',
    onSearch: (value) => [
      {
        field: 'name',
        operator: 'contains',
        value,
      },
    ],
    optionValue: (option: IRouteOption) => String(option.id),
    optionLabel: 'name',
  });

  return (
    <>
      <CreateButton onClick={() => show()}>Add</CreateButton>
      <Modal opened={visible} onClose={close} title={title}>
        <input type="hidden" {...getInputProps('school_id')} value={schoolId} />
        <Select
          mt={8}
          label="Route Option"
          placeholder="Choose a route option"
          {...getInputProps('route_option_id')}
          {...selectProps}
        />
        <Flex mt={8} justify="flex-end">
          <SaveButton {...saveButtonProps} />
        </Flex>
      </Modal>
    </>
  );
};
