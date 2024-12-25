import { Flex, Modal, Select } from '@mantine/core';
import { useModalForm } from '@/hooks/admin';
import { ID, RouteTime } from '@/types/admin';
import { CreateButton, SaveButton } from '../buttons';

export interface CreateRouteRunModalProps {
  routeId: ID;
}

export const CreateRouteRunModal = ({ routeId }: CreateRouteRunModalProps) => {
  const {
    getInputProps,
    saveButtonProps,
    modal: { show, close, title, visible },
  } = useModalForm({
    refineCoreProps: {
      resource: 'route_runs',
      action: 'create',
    },
    initialValues: {
      route_id: routeId,
      route_time: RouteTime.AM,
    },
  });

  return (
    <>
      <CreateButton onClick={() => show()} />
      <Modal opened={visible} onClose={close} title={title}>
        <input type="hidden" {...getInputProps('route_id')} />
        <Select
          mt={8}
          label="Route Time"
          placeholder="When will this run occur?"
          data={[
            { label: 'AM', value: RouteTime.AM },
            { label: 'PM', value: RouteTime.PM },
            { label: 'Both', value: RouteTime.BOTH },
          ]}
          {...getInputProps('route_time')}
        />
        <Flex mt={8} justify="flex-end">
          <SaveButton {...saveButtonProps} />
        </Flex>
      </Modal>
    </>
  );
};
