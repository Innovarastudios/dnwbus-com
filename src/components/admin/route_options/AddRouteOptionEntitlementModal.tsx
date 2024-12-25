import { Flex, Modal, Select } from '@mantine/core';
import { useModalForm, useSelect } from '@/hooks/admin';
import { ID, IRoute, IRouteRun } from '@/types/admin';
import { CreateButton, SaveButton } from '../buttons';

export interface AddRouteOptionEntitlementModalProps {
  routeOptionId: ID;
}

type TItem = IRouteRun & {
  routes: Pick<IRoute, 'name' | 'code'>;
};

export const AddRouteOptionEntitlementModal = ({
  routeOptionId,
}: AddRouteOptionEntitlementModalProps) => {
  const {
    getInputProps,
    saveButtonProps,
    modal: { show, close, title, visible },
  } = useModalForm({
    refineCoreProps: {
      resource: 'route_option_entitlements',
      action: 'create',
    },
    initialValues: {
      route_option_id: routeOptionId,
      route_run_id: '',
    },
  });

  const { selectProps } = useSelect<TItem>({
    resource: 'route_runs',
    onSearch: (value) =>
      value.split(' ').flatMap((word) => [
        {
          field: 'routes.name',
          operator: 'contains',
          value: word,
        },
        {
          field: 'routes.code',
          operator: 'contains',
          value: word,
        },
        {
          field: 'route_time',
          operator: 'contains',
          value: word,
        },
      ]),
    meta: {
      select: '*, routes(name, code)',
    },
    optionValue: (option: TItem) => String(option.id),
    optionLabel: (option: TItem) =>
      `${option.routes.name} (${option.routes.code}) - ${option.route_time}`,
  });

  return (
    <>
      <CreateButton onClick={() => show()}>Add</CreateButton>
      <Modal opened={visible} onClose={close} title={title}>
        <input
          type="hidden"
          {...getInputProps('route_option_id')}
          value={routeOptionId}
        />
        <Select
          mt={8}
          label="Route Run"
          placeholder="Choose a route run"
          {...getInputProps('route_run_id')}
          {...selectProps}
        />
        <Flex mt={8} justify="flex-end">
          <SaveButton {...saveButtonProps} />
        </Flex>
      </Modal>
    </>
  );
};
