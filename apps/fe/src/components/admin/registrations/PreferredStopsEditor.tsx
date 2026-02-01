import React, { useEffect, useState } from 'react';
import { Box, Loader, Select, Stack, Text } from '@mantine/core';
import { getOrCreateClient } from '@/lib/supabase/client';

interface RouteRun {
  id: number;
  route_time: 'am' | 'pm' | 'both';
}

interface Stop {
  id: number;
  address: string;
}

interface PreferredStopsEditorProps {
  studentId: number;
  routeOptionId: number;
  preferredStops: Record<number, number>; // route_run_id → stop_id
  onChange: (preferredStops: Record<number, number>) => void;
}

export function PreferredStopsEditor(props: PreferredStopsEditorProps) {
  const [routeRuns, setRouteRuns] = useState<RouteRun[]>([]);
  const [stopsByRouteRun, setStopsByRouteRun] = useState<
    Record<number, Stop[]>
  >({});
  const [isLoadingStops, setIsLoadingStops] = useState(false);

  // Fetch route runs and stops when route option changes
  useEffect(() => {
    const fetchRouteRunsAndStops = async () => {
      if (!props.routeOptionId) {
        setRouteRuns([]);
        setStopsByRouteRun({});
        return;
      }

      setIsLoadingStops(true);
      const supabase = getOrCreateClient();

      try {
        // Fetch route runs for the selected route option
        const { data: entitlements, error: entitlementsError } = await supabase
          .from('route_option_entitlements')
          .select('route_run_id, route_runs(id, route_time)')
          .eq('route_option_id', props.routeOptionId);

        if (entitlementsError) throw entitlementsError;

        const runs = (entitlements || [])
          .map((e: any) => e.route_runs as RouteRun | null)
          .filter((run): run is RouteRun => run !== null);

        setRouteRuns(runs);

        // Fetch stops for each route run
        const stopsData: Record<number, Stop[]> = {};
        await Promise.all(
          runs.map(async (run) => {
            const { data: runStops, error: stopsError } = await supabase
              .from('route_run_stops')
              .select('stop_id, stops(id, address)')
              .eq('route_run_id', run.id)
              .order('position');

            if (stopsError) throw stopsError;

            stopsData[run.id] = (runStops || [])
              .map((rs: any) => rs.stops as Stop | null)
              .filter((stop): stop is Stop => stop !== null);
          }),
        );

        setStopsByRouteRun(stopsData);
      } catch (error) {
        console.error('Error fetching route runs and stops:', error);
      } finally {
        setIsLoadingStops(false);
      }
    };

    fetchRouteRunsAndStops();
  }, [props.routeOptionId]);

  const handleStopChange = (routeRunId: number, value: string | null) => {
    const newPreferredStops = { ...props.preferredStops };
    if (value) {
      newPreferredStops[routeRunId] = Number(value);
    } else {
      delete newPreferredStops[routeRunId];
    }
    props.onChange(newPreferredStops);
  };

  if (!props.routeOptionId) return null;
  if (routeRuns.length === 0 && !isLoadingStops) return null;

  return (
    <Stack gap="xs">
      <Box>
        <Text size="sm" fw={500} mb={4}>
          Preferred Stops (Optional)
        </Text>
        <Text size="xs" c="dimmed">
          Select preferred pickup/drop-off stops for each route time
        </Text>
      </Box>
      {isLoadingStops ? (
        <Box p="md" style={{ textAlign: 'center' }}>
          <Loader size="sm" />
        </Box>
      ) : (
        <Stack gap="xs">
          {routeRuns.map((run) => {
            const stops = stopsByRouteRun[run.id] || [];
            const timeLabel =
              run.route_time === 'am'
                ? 'AM'
                : run.route_time === 'pm'
                  ? 'PM'
                  : 'AM/PM';
            const selectedStopId = props.preferredStops[run.id];

            return (
              <Select
                key={run.id}
                label={`${timeLabel} Route`}
                placeholder={`Select preferred stop for ${timeLabel} route`}
                value={selectedStopId?.toString() || ''}
                onChange={(value) => handleStopChange(run.id, value)}
                data={stops.map((stop) => ({
                  value: stop.id.toString(),
                  label: stop.address,
                }))}
                clearable
              />
            );
          })}
        </Stack>
      )}
    </Stack>
  );
}
