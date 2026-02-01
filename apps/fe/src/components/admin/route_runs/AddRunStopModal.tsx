import { Flex, Modal, Select } from '@mantine/core';
import { useModalForm, useSelect } from '@/hooks/admin';
import { ID, IStop } from '@/types/admin';
import { CreateButton, SaveButton } from '../buttons';

export interface AddRunStopModalProps {
  runId: ID;
  nextPosition: number;
}

export const AddRunStopModal = ({
  runId,
  nextPosition,
}: AddRunStopModalProps) => {
  const {
    getInputProps,
    saveButtonProps,
    modal: { show, close, title, visible },
  } = useModalForm({
    refineCoreProps: {
      resource: 'route_run_stops',
      action: 'create',
    },
    initialValues: {
      route_run_id: runId,
      position: nextPosition,
      stop_id: '',
    },
  });

  const { selectProps } = useSelect<IStop>({
    resource: 'stops',
    onSearch: (value) => [
      {
        field: 'name',
        operator: 'contains',
        value,
      },
      {
        field: 'address',
        operator: 'contains',
        value,
      },
    ],
    optionValue: (stop: IStop) => String(stop.id),
    optionLabel: (stop: IStop) =>
      stop.name ? `${stop.name} – ${stop.address}` : stop.address,
  });

  const position = getInputProps('position');

  return (
    <>
      <CreateButton
        onClick={() => {
          position.onChange(nextPosition);
          show();
        }}
      >
        Add
      </CreateButton>
      <Modal opened={visible} onClose={close} title={title}>
        <input type="hidden" {...getInputProps('route_run_id')} value={runId} />
        <input type="hidden" {...position} />
        Stop #{nextPosition}
        <Select
          mt={8}
          label="Stop"
          placeholder="Choose a stop"
          {...getInputProps('stop_id')}
          {...selectProps}
        />
        <Flex mt={8} justify="flex-end">
          <SaveButton {...saveButtonProps} />
        </Flex>
      </Modal>
    </>
  );
};
