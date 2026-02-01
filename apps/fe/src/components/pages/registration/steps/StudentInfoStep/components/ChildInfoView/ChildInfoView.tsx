import React, { useEffect, useState } from 'react';
import { Box, Center, Group, Loader, Stack, Text } from '@mantine/core';
import { Select, TextInput } from '@/components/inputs';
import { MoneyView } from '@/components/MoneyView';
import { StudentGrade } from '@/lib/registration/interfaces';
import { formatGrade } from '@/lib/registration/utils';
import { getOrCreateClient } from '@/lib/supabase/client';
import { ChildInfo, RouteOption, SchoolOption } from '../../StudentInfoStep';
import classes from './ChildInfoView.module.css';

interface RouteRun {
  id: number;
  route_time: 'am' | 'pm' | 'both';
}

interface Stop {
  id: number;
  address: string;
}

interface ChildInfoViewProps {
  length: number;
  school: SchoolOption | undefined;
  routeOption: RouteOption | undefined;
  routeOptions: RouteOption[];
  handleChildChange: (idx: number, child: Partial<ChildInfo>) => void;
  handleRemoveChild: (idx: number) => void;
  schools: SchoolOption[];
  routeOptionsBySchool: Record<number, RouteOption[]>;
  child: ChildInfo;
  idx: number;
}

export function ChildInfoView(props: ChildInfoViewProps) {
  const [routeRuns, setRouteRuns] = useState<RouteRun[]>([]);
  const [stopsByRouteRun, setStopsByRouteRun] = useState<
    Record<number, Stop[]>
  >({});
  const [isLoadingStops, setIsLoadingStops] = useState(false);

  // Group schools by type for the select dropdown
  const schoolData = React.useMemo(() => {
    if (!props.schools || props.schools.length === 0) return [];

    // Group schools by type
    const grouped = (props.schools || []).reduce(
      (acc, school) => {
        if (!acc[school.type]) {
          acc[school.type] = [];
        }
        acc[school.type].push({
          value: school.name,
          label: school.name,
        });
        return acc;
      },
      {} as Record<string, Array<{ value: string; label: string }>>,
    );

    // Convert to Mantine's grouped format
    return Object.entries(grouped).map(([group, items]) => ({
      group,
      items,
    }));
  }, [props.schools]);

  // Fetch route runs and stops when route option changes
  useEffect(() => {
    const fetchRouteRunsAndStops = async () => {
      if (!props.child.route_option_id) {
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
          .eq('route_option_id', props.child.route_option_id);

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
  }, [props.child.route_option_id]);

  return (
    <Stack>
      <TextInput
        label="Student Name"
        placeholder="Enter student's full name"
        value={props.child.name || ''}
        onChange={(e) =>
          props.handleChildChange(props.idx, {
            name: e.target.value,
          })
        }
      />
      <Group grow>
        <TextInput
          label="Age"
          placeholder="Enter student's age"
          value={props.child.age || ''}
          onChange={(e) =>
            props.handleChildChange(props.idx, {
              age: e.target.value ? Number(e.target.value) : undefined,
            })
          }
        />
        <Select
          label="Grade"
          placeholder="Select grade"
          value={props.child.grade || ''}
          onChange={(grade) =>
            props.handleChildChange(props.idx, {
              grade: grade as StudentGrade,
            })
          }
          data={
            StudentGrade
              ? Object.values(StudentGrade).map((grade) => ({
                  label: formatGrade(grade),
                  value: grade,
                }))
              : []
          }
        />
      </Group>
      <Select
        label="School"
        placeholder="Select school"
        value={props.school?.name || ''}
        onChange={(schoolName) => {
          const school = props.schools.find((s) => s.name === schoolName);
          props.handleChildChange(props.idx, {
            school_id: school?.id,
            route_option_id: undefined, // Clear route selection when school changes
            preferred_stops: {}, // Clear preferred stops when school changes
          });
        }}
        data={schoolData}
      />
      <Stack gap="xs">
        <Box>
          <Text size="sm" fw={500} mb={4}>
            Route Options
          </Text>
          <Text size="xs" c="dimmed">
            {props.school
              ? 'Select a route option for this student'
              : 'Select a school from the dropdown to see available route options'}
          </Text>
        </Box>
        {props.school ? (
          <Stack pt="xs" gap="xs">
            {(props.routeOptions || []).map((route) => (
              <Box
                key={route.id}
                onClick={() => {
                  props.handleChildChange(props.idx, {
                    route_option_id: route.id,
                    preferred_stops: {}, // Clear preferred stops when route option changes
                  });
                }}
                className={`${classes.optionCard} ${props.child.route_option_id === route.id ? classes.selected : ''}`}
                style={{
                  backgroundColor: '#f3f0e7',
                  border:
                    props.child.route_option_id === route.id
                      ? '3px solid #edb12a'
                      : '2px solid transparent',
                  padding:
                    props.child.route_option_id === route.id
                      ? 'calc(1rem - 1px)'
                      : '1rem',
                  borderRadius: '8px',
                  minHeight: '3.5rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'all 0.2s ease',
                  cursor: 'pointer',
                  color: '#1b170e',
                  fontSize: '1rem',
                  fontWeight: 400,
                  lineHeight: 1.5,
                  userSelect: 'none',
                }}
                role="radio"
                aria-checked={props.child.route_option_id === route.id}
                data-checked={props.child.route_option_id === route.id}
              >
                <Center>
                  <Stack gap={4} align="center">
                    <Text size="sm" fw={500}>
                      {route.name}
                    </Text>
                    <Text size="xs" c="dimmed">
                      <MoneyView value={route.price} span />
                      {route.is_door_to_door_offered &&
                        ' • Door-to-Door Available'}
                    </Text>
                  </Stack>
                </Center>
              </Box>
            ))}
          </Stack>
        ) : (
          <Box
            p="xl"
            style={{
              backgroundColor: '#f8f9fa',
              borderRadius: '8px',
              border: '1px dashed #dee2e6',
              textAlign: 'center',
            }}
          >
            <Text size="sm" c="dimmed">
              No route options available yet
            </Text>
          </Box>
        )}
      </Stack>

      {/* Preferred Stop Selection - One dropdown per route run */}
      {props.child.route_option_id && routeRuns.length > 0 && (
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
                const selectedStopId = props.child.preferred_stops?.[run.id];

                return (
                  <Select
                    key={run.id}
                    label={`${timeLabel} Route`}
                    placeholder={`Select preferred stop for ${timeLabel} route`}
                    value={selectedStopId?.toString() || ''}
                    onChange={(value) => {
                      const newPreferredStops = {
                        ...(props.child.preferred_stops || {}),
                      };
                      if (value) {
                        newPreferredStops[run.id] = Number(value);
                      } else {
                        delete newPreferredStops[run.id];
                      }
                      props.handleChildChange(props.idx, {
                        preferred_stops: newPreferredStops,
                      });
                    }}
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
      )}
    </Stack>
  );
}
