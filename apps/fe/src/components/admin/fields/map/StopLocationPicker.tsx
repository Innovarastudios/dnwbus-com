'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import styles from './StopLocationPicker.module.scss';
import { TbMapPin, TbSearch } from 'react-icons/tb';
import {
  Combobox,
  Loader,
  Stack,
  Text,
  TextInput,
  useCombobox,
} from '@mantine/core';
import { useDebouncedValue } from '@mantine/hooks';
import { useGoogleMaps } from '@/components/fields/text/AddressInput/hooks/useGoogleMaps';
import { usePlacesAutocomplete } from '@/components/fields/text/AddressInput/hooks/usePlacesAutocomplete';

interface StopLocationPickerProps {
  value: {
    address: string;
    lat: number;
    lon: number;
  };
  onChange: (value: { address: string; lat: number; lon: number }) => void;
  error?: string;
}

const DEFAULT_CENTER = { lat: 43.6532, lng: -79.3832 }; // Toronto
const DEFAULT_ZOOM = 12;
const MARKER_ZOOM = 15;

export function StopLocationPicker({
  value,
  onChange,
  error,
}: StopLocationPickerProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<google.maps.Map | null>(null);
  const markerRef = useRef<google.maps.Marker | null>(null);
  const geocoderRef = useRef<google.maps.Geocoder | null>(null);

  const [searchValue, setSearchValue] = useState('');
  const [debouncedSearchValue] = useDebouncedValue(searchValue, 300);

  const { maps, geocoding, isReady, isLoading } = useGoogleMaps();
  const {
    suggestions,
    fetchSuggestions,
    selectSuggestion,
    isLoading: isSearchLoading,
  } = usePlacesAutocomplete();

  const combobox = useCombobox({
    onDropdownClose: () => combobox.resetSelectedOption(),
  });

  // Initialize geocoder
  useEffect(() => {
    if (geocoding && !geocoderRef.current) {
      geocoderRef.current = new geocoding.Geocoder();
    }
  }, [geocoding]);

  // Reverse geocode coordinates to address
  const reverseGeocode = useCallback(
    async (lat: number, lng: number): Promise<string> => {
      if (!geocoderRef.current) {
        return `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
      }

      try {
        const result = await geocoderRef.current.geocode({
          location: { lat, lng },
        });

        if (result.results && result.results.length > 0) {
          return result.results[0].formatted_address;
        }
      } catch (error) {
        console.error('Reverse geocoding failed:', error);
      }

      return `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
    },
    [],
  );

  // Handle map click
  const handleMapClick = useCallback(
    async (e: google.maps.MapMouseEvent) => {
      if (!e.latLng) return;

      const lat = e.latLng.lat();
      const lng = e.latLng.lng();
      const address = await reverseGeocode(lat, lng);

      onChange({ address, lat, lon: lng });
    },
    [onChange, reverseGeocode],
  );

  // Handle marker drag
  const handleMarkerDrag = useCallback(async () => {
    if (!markerRef.current) return;

    const position = markerRef.current.getPosition();
    if (!position) return;

    const lat = position.lat();
    const lng = position.lng();
    const address = await reverseGeocode(lat, lng);

    onChange({ address, lat, lon: lng });
  }, [onChange, reverseGeocode]);

  // Initialize map
  useEffect(() => {
    if (!isReady || !maps || !mapRef.current || mapInstanceRef.current) {
      return;
    }

    const center =
      value.lat !== 0 && value.lon !== 0
        ? { lat: value.lat, lng: value.lon }
        : DEFAULT_CENTER;

    const zoom =
      value.lat !== 0 && value.lon !== 0 ? MARKER_ZOOM : DEFAULT_ZOOM;

    mapInstanceRef.current = new maps.Map(mapRef.current, {
      center,
      zoom,
      mapTypeControl: false,
      streetViewControl: false,
      fullscreenControl: false,
    });

    // Add click listener to map
    mapInstanceRef.current.addListener('click', handleMapClick);
  }, [isReady, maps, value.lat, value.lon, handleMapClick]);

  // Initialize or update marker
  useEffect(() => {
    if (!isReady || !maps || !mapInstanceRef.current) {
      return;
    }

    if (value.lat !== 0 && value.lon !== 0) {
      const position = { lat: value.lat, lng: value.lon };

      if (!markerRef.current) {
        // Create marker
        markerRef.current = new google.maps.Marker({
          position,
          map: mapInstanceRef.current,
          draggable: true,
          title: value.address || 'Stop Location',
        });

        // Add drag listener
        markerRef.current.addListener('dragend', handleMarkerDrag);
      } else {
        // Update existing marker
        markerRef.current.setPosition(position);
        if (value.address) {
          markerRef.current.setTitle(value.address);
        }
      }

      // Center map on marker
      mapInstanceRef.current.setCenter(position);
      mapInstanceRef.current.setZoom(MARKER_ZOOM);
    } else if (markerRef.current) {
      // Remove marker if coordinates are reset
      markerRef.current.setMap(null);
      markerRef.current = null;
    }
  }, [isReady, maps, value.lat, value.lon, value.address, handleMarkerDrag]);

  // Fetch search suggestions
  useEffect(() => {
    if (debouncedSearchValue) {
      fetchSuggestions(debouncedSearchValue);
    }
  }, [debouncedSearchValue, fetchSuggestions]);

  // Handle search suggestion selection
  const handleSuggestionSelect = useCallback(
    async (suggestion: google.maps.places.PlacePrediction) => {
      const result = await selectSuggestion(suggestion);

      // Format address from structured address components
      const addressParts = [
        result.addressLine1,
        result.city,
        result.state,
        result.zip,
      ].filter(Boolean);
      const address = addressParts.join(', ') || '';

      onChange({
        address,
        lat: result.latitude,
        lon: result.longitude,
      });

      setSearchValue('');
      combobox.closeDropdown();
    },
    [selectSuggestion, onChange, combobox],
  );

  const options = (suggestions || []).map((suggestion) => (
    <Combobox.Option
      key={suggestion.placeId}
      value={suggestion.placeId}
      onClick={() => handleSuggestionSelect(suggestion)}
    >
      {suggestion.text?.toString()}
    </Combobox.Option>
  ));

  return (
    <Stack gap="md">
      <div className={`${styles.mapContainer} ${error ? styles.error : ''}`}>
        {isLoading && (
          <div className={styles.loadingOverlay}>
            <Loader size="lg" />
            <Text size="sm" mt="md" c="dimmed">
              Loading map...
            </Text>
          </div>
        )}

        {isReady && (
          <div className={styles.searchOverlay}>
            <Combobox
              store={combobox}
              onOptionSubmit={() => {
                // Handled by option onClick
              }}
            >
              <Combobox.Target>
                <TextInput
                  placeholder="Search for an address..."
                  value={searchValue}
                  onChange={(event) => {
                    setSearchValue(event.currentTarget.value);
                    combobox.openDropdown();
                  }}
                  onFocus={() => combobox.openDropdown()}
                  onBlur={() => combobox.closeDropdown()}
                  leftSection={<TbSearch size={16} />}
                  rightSection={isSearchLoading ? <Loader size="xs" /> : null}
                />
              </Combobox.Target>

              <Combobox.Dropdown>
                <Combobox.Options>
                  {options.length > 0 ? (
                    options
                  ) : (
                    <Combobox.Empty>
                      {searchValue
                        ? 'No results found'
                        : 'Start typing to search...'}
                    </Combobox.Empty>
                  )}
                </Combobox.Options>
              </Combobox.Dropdown>
            </Combobox>
          </div>
        )}

        <div ref={mapRef} className={styles.mapCanvas} />
      </div>

      {error && (
        <Text c="red" size="sm">
          {error}
        </Text>
      )}

      <div className={styles.infoBox}>
        {value.address && (
          <Text size="sm" className={styles.addressText}>
            <TbMapPin size={16} style={{ verticalAlign: 'middle' }} />{' '}
            {value.address}
          </Text>
        )}

        {value.lat !== 0 && value.lon !== 0 && (
          <Text size="xs" c="dimmed" className={styles.coordText}>
            Coordinates: {value.lat.toFixed(6)}, {value.lon.toFixed(6)}
          </Text>
        )}

        {(!value.address || value.lat === 0) && (
          <Text size="sm" c="dimmed" fs="italic">
            Click on the map or search for an address to place a stop marker
          </Text>
        )}
      </div>
    </Stack>
  );
}
