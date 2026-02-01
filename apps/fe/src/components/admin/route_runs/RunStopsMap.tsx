'use client';

import { useEffect, useMemo, useRef } from 'react';
import styles from './RunStopsMap.module.scss';
import { useList } from '@refinedev/core';
import { TbMapPin } from 'react-icons/tb';
import { Card, Loader, Stack, Text } from '@mantine/core';
import { useGoogleMaps } from '@/components/fields/text/AddressInput/hooks/useGoogleMaps';
import { ID, IRouteRunStop, IStop } from '@/types/admin';

export interface RunStopsMapProps {
  runId: ID;
}

type TItem = IRouteRunStop & {
  stops: Pick<IStop, 'name' | 'address' | 'lat' | 'lon'>;
};

export const RunStopsMap = ({ runId }: RunStopsMapProps) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<google.maps.Map | null>(null);
  const markersRef = useRef<google.maps.Marker[]>([]);
  const activeInfoWindowRef = useRef<google.maps.InfoWindow | null>(null);

  const { maps, isLoading, isReady } = useGoogleMaps();

  // Fetch stops data using the same query as RunStopsList
  const { data, isLoading: isDataLoading } = useList<TItem>({
    resource: 'route_run_stops',
    meta: {
      select: '*, stops(name, address, lat, lon)',
    },
    filters: [
      {
        field: 'route_run_id',
        operator: 'eq',
        value: runId,
      },
    ],
    sorters: [
      {
        field: 'position',
        order: 'asc',
      },
    ],
    pagination: {
      mode: 'off',
    },
  });

  const stops = useMemo(() => data?.data ?? [], [data?.data]);

  useEffect(() => {
    if (!isReady || !maps || !mapRef.current || stops.length === 0) {
      return;
    }

    // Initialize map if not already created
    if (!mapInstanceRef.current) {
      mapInstanceRef.current = new maps.Map(mapRef.current, {
        mapTypeControl: false,
        streetViewControl: false,
        fullscreenControl: true,
      });
    }

    // Clear existing markers
    markersRef.current.forEach((marker) => marker.setMap(null));
    markersRef.current = [];

    // Create bounds to fit all markers
    const bounds = new google.maps.LatLngBounds();

    // Create markers for each stop
    stops.forEach((stop) => {
      const { lat, lon } = stop.stops;

      // Skip stops without valid coordinates
      if (!lat || !lon || lat === 0 || lon === 0) {
        return;
      }

      const position = { lat, lng: lon };
      bounds.extend(position);

      // Create marker with numbered label
      const marker = new google.maps.Marker({
        position,
        map: mapInstanceRef.current!,
        label: {
          text: String(stop.position),
          color: 'white',
          fontWeight: 'bold',
          fontSize: '14px',
        },
        title: stop.stops.name || stop.stops.address,
      });

      // Create info window
      const infoWindow = new google.maps.InfoWindow({
        content: `
          <div style="padding: 8px; min-width: 200px;">
            <strong style="font-size: 16px;">Stop #${stop.position}</strong><br/>
            ${stop.stops.name ? `<div style="margin-top: 4px; font-weight: 500;">${stop.stops.name}</div>` : ''}
            <div style="margin-top: 4px; color: #666;">${stop.stops.address}</div>
          </div>
        `,
      });

      // Add click listener to open info window
      marker.addListener('click', () => {
        // Close previously open info window
        if (activeInfoWindowRef.current) {
          activeInfoWindowRef.current.close();
        }
        infoWindow.open(mapInstanceRef.current!, marker);
        activeInfoWindowRef.current = infoWindow;
      });

      markersRef.current.push(marker);
    });

    // Fit map to show all markers
    if (markersRef.current.length > 0) {
      mapInstanceRef.current.fitBounds(bounds);

      // Add some padding for single marker
      if (markersRef.current.length === 1) {
        // If only one marker, set a reasonable zoom level
        mapInstanceRef.current.setZoom(15);
      }
    }

    // Cleanup function
    return () => {
      if (activeInfoWindowRef.current) {
        activeInfoWindowRef.current.close();
      }
    };
  }, [isReady, maps, stops]);

  if (isDataLoading) {
    return (
      <Card withBorder>
        <div className={styles.mapContainer}>
          <div className={styles.loadingOverlay}>
            <Loader size="lg" />
            <Text size="sm" mt="md" c="dimmed">
              Loading map...
            </Text>
          </div>
        </div>
      </Card>
    );
  }

  if (stops.length === 0) {
    return (
      <Card withBorder>
        <Stack align="center" gap="xs" py="xl">
          <TbMapPin size={24} style={{ opacity: 0.5 }} />
          <Text c="dimmed" size="sm">
            No stops to display
          </Text>
        </Stack>
      </Card>
    );
  }

  const validStops = stops.filter(
    (stop) =>
      stop.stops.lat &&
      stop.stops.lon &&
      stop.stops.lat !== 0 &&
      stop.stops.lon !== 0,
  );

  if (validStops.length === 0) {
    return (
      <Card withBorder>
        <Stack align="center" gap="xs" py="xl">
          <TbMapPin size={24} style={{ opacity: 0.5 }} />
          <Text c="dimmed" size="sm">
            No stop coordinates available
          </Text>
        </Stack>
      </Card>
    );
  }

  return (
    <Card withBorder>
      <div className={styles.mapContainer}>
        {isLoading && (
          <div className={styles.loadingOverlay}>
            <Loader size="lg" />
            <Text size="sm" mt="md" c="dimmed">
              Loading map...
            </Text>
          </div>
        )}
        <div ref={mapRef} className={styles.mapCanvas} />
      </div>
    </Card>
  );
};
