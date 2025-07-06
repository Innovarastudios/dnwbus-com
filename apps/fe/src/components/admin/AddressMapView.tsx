'use client';

import { useEffect, useRef } from 'react';
import { TbMapPin } from 'react-icons/tb';
import { Card, Stack, Text, Title } from '@mantine/core';

interface AddressData {
  address_line1?: string | null;
  address_line2?: string | null;
  city?: string | null;
  state?: string | null;
  zip?: string | null;
  country?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  address_type?: string;
}

interface AddressMapViewProps {
  addresses: AddressData[];
  googleMapsApiKey: string;
}

export function AddressMapView({
  addresses,
  googleMapsApiKey,
}: AddressMapViewProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<google.maps.Map | null>(null);

  useEffect(() => {
    if (!mapRef.current || addresses.length === 0) return;

    const loadGoogleMaps = () => {
      if (!window.google) {
        const script = document.createElement('script');
        script.src = `https://maps.googleapis.com/maps/api/js?key=${googleMapsApiKey}&libraries=places`;
        script.async = true;
        script.defer = true;
        script.onload = initializeMap;
        document.head.appendChild(script);
      } else {
        initializeMap();
      }
    };

    const initializeMap = () => {
      if (!mapRef.current) return;

      // Find the primary address or first address with coordinates
      const primaryAddress =
        addresses.find(
          (addr) =>
            addr.address_type === 'primary' && addr.latitude && addr.longitude,
        ) || addresses.find((addr) => addr.latitude && addr.longitude);

      if (
        !primaryAddress ||
        !primaryAddress.latitude ||
        !primaryAddress.longitude
      ) {
        return;
      }

      const center = {
        lat: primaryAddress.latitude,
        lng: primaryAddress.longitude,
      };

      // Initialize map
      mapInstanceRef.current = new google.maps.Map(mapRef.current, {
        center,
        zoom: 15,
        mapTypeControl: false,
        streetViewControl: false,
      });

      // Add markers for all addresses with coordinates
      addresses.forEach((address) => {
        if (address.latitude && address.longitude) {
          const marker = new google.maps.Marker({
            position: { lat: address.latitude, lng: address.longitude },
            map: mapInstanceRef.current!,
            title: formatAddressLabel(address),
          });

          // Add info window
          const infoWindow = new google.maps.InfoWindow({
            content: `
              <div style="padding: 8px;">
                <strong>${address.address_type || 'Address'}</strong><br/>
                ${formatAddressDisplay(address)}
              </div>
            `,
          });

          marker.addListener('click', () => {
            infoWindow.open(mapInstanceRef.current!, marker);
          });

          // Open primary address info window by default
          if (address.address_type === 'primary') {
            infoWindow.open(mapInstanceRef.current!, marker);
          }
        }
      });
    };

    loadGoogleMaps();

    return () => {
      // Cleanup if needed
    };
  }, [addresses, googleMapsApiKey]);

  const formatAddressDisplay = (address: AddressData) => {
    const parts = [
      address.address_line1,
      address.address_line2,
      address.city,
      address.state,
      address.zip,
    ].filter(Boolean);
    return parts.join(', ');
  };

  const formatAddressLabel = (address: AddressData) => {
    const typeLabels: Record<string, string> = {
      primary: 'Primary Address',
      billing: 'Billing Address',
      alternate: 'Alternate Address',
      pickup: 'Pickup Address',
      'drop-off': 'Drop-off Address',
    };
    return typeLabels[address.address_type || ''] || 'Address';
  };

  if (addresses.length === 0) {
    return (
      <Card withBorder>
        <Stack align="center" gap="xs">
          <TbMapPin size={24} style={{ opacity: 0.5 }} />
          <Text c="dimmed" size="sm">
            No address information available
          </Text>
        </Stack>
      </Card>
    );
  }

  const hasCoordinates = addresses.some(
    (addr) => addr.latitude && addr.longitude,
  );

  return (
    <Card withBorder>
      <Title order={4} mb="md">
        Address Information
      </Title>
      <Stack gap="md">
        {addresses.map((address, index) => (
          <div key={index}>
            <Text size="sm" c="dimmed" fw={500}>
              {formatAddressLabel(address)}
            </Text>
            <Text size="sm">{formatAddressDisplay(address)}</Text>
          </div>
        ))}

        {hasCoordinates && (
          <div
            ref={mapRef}
            style={{
              width: '100%',
              height: '300px',
              borderRadius: '4px',
              marginTop: '16px',
            }}
          />
        )}
      </Stack>
    </Card>
  );
}
