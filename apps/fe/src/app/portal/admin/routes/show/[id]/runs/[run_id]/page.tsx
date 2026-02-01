'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useShow } from '@refinedev/core';
import { Anchor, Breadcrumbs, Group, Stack, Text } from '@mantine/core';
import { Show } from '@/components/admin';
import { RunStopsList } from '@/components/admin/route_runs/RunStopsList';
import { RunStopsMap } from '@/components/admin/route_runs/RunStopsMap';
import { IRoute, IRouteRun } from '@/types/admin';

export default function RouteShow() {
  const { run_id, id } = useParams<{
    id: string;
    run_id: string;
  }>();

  const { query: runQuery } = useShow<IRouteRun>({
    resource: 'route_runs',
    id: run_id,
  });

  const { query: routeQuery } = useShow<IRoute>({
    resource: 'routes',
    id,
  });

  if (runQuery.isLoading || routeQuery.isLoading) {
    return <p>Loading...</p>;
  }

  const {
    data: { route_time },
  } = runQuery.data!;

  const {
    data: { name, code },
  } = routeQuery.data!;

  return (
    <Show
      resource="route_runs"
      recordItemId={run_id}
      goBack={null}
      headerButtons={<></>}
      breadcrumb={
        <Breadcrumbs
          aria-label="breadcrumb"
          styles={{
            separator: { marginRight: 8, marginLeft: 8, color: 'dimgray' },
          }}
        >
          <Group gap={4} align="center" wrap="nowrap">
            <Anchor
              component={Link}
              color="dimmed"
              href="/portal/admin/routes"
              size="sm"
            >
              Routes
            </Anchor>
          </Group>
          <Group gap={4} align="center" wrap="nowrap">
            <Anchor
              component={Link}
              color="dimmed"
              href={`/portal/admin/routes/show/${id}`}
              size="sm"
            >
              {code}
            </Anchor>
          </Group>
          <Group gap={4} align="center" wrap="nowrap">
            <Text color="dimmed" size="sm">
              {route_time}
            </Text>
          </Group>
        </Breadcrumbs>
      }
      title={
        <h1>
          {name} ({code}) - {route_time}
        </h1>
      }
    >
      <Stack gap="lg">
        <RunStopsMap runId={run_id} />
        <RunStopsList runId={run_id} />
      </Stack>
    </Show>
  );
}
