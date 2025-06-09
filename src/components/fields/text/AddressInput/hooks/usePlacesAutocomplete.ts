import { useCallback, useEffect, useState } from 'react';
import {
  getStructuredAddressComponents,
  StructuredAddress,
} from '../utils/googlemaps';
import { usePlacesApi } from './usePlacesApi';

export type GeocodedAddress = StructuredAddress & {
  latitude: number;
  longitude: number;
};

export interface UsePlacesAutocompleteResult {
  suggestions?: google.maps.places.PlacePrediction[];
  fetchSuggestions: (input: string) => Promise<void>;
  selectSuggestion: (
    suggestion: google.maps.places.PlacePrediction,
  ) => Promise<GeocodedAddress>;
  isReady: boolean;
  isLoading: boolean;
}

export function usePlacesAutocomplete(): UsePlacesAutocompleteResult {
  const { places, ...placesApi } = usePlacesApi();
  const [suggestions, setSuggestions] = useState<
    google.maps.places.PlacePrediction[]
  >([]);
  const [token, setToken] =
    useState<google.maps.places.AutocompleteSessionToken>();
  const [isLoading, setIsLoading] = useState(false);

  const refreshToken = useCallback(() => {
    if (!places) {
      return;
    }

    setToken(new places.AutocompleteSessionToken());
  }, [places]);

  useEffect(refreshToken, [refreshToken]);

  const fetchSuggestions = useCallback(
    async (input: string) => {
      setIsLoading(true);
      try {
        if (!places) {
          return;
        }

        if (!input) {
          // `fetchAutocompleteSuggestions` doesn't accept empty string
          setSuggestions([]);
          return;
        }

        const { suggestions } =
          await places.AutocompleteSuggestion.fetchAutocompleteSuggestions({
            input,
            sessionToken: token,
            includedRegionCodes: ['CA'],
          });

        setSuggestions(
          suggestions
            .map((suggestion) => suggestion.placePrediction)
            .filter((prediction) => prediction !== null),
        );
      } finally {
        setIsLoading(false);
      }
    },
    [places, token],
  );

  const selectSuggestion = useCallback(
    async (suggestion: google.maps.places.PlacePrediction) => {
      const place = suggestion.toPlace();
      await place.fetchFields({
        fields: ['addressComponents', 'location'],
      });

      const structuredAddress = getStructuredAddressComponents(
        place.addressComponents ?? [],
      );

      refreshToken();

      return {
        ...structuredAddress,
        latitude: place.location!.lat(),
        longitude: place.location!.lng(),
      };
    },
    [refreshToken],
  );

  return {
    isReady: placesApi.isReady && Boolean(token),
    isLoading: placesApi.isLoading || isLoading,
    suggestions,
    fetchSuggestions,
    selectSuggestion,
  };
}
