import { useEffect, useState } from 'react';
import { Loader } from '@googlemaps/js-api-loader';
import { config } from '@/lib/config';

export interface UseGoogleMapsResult {
  maps?: google.maps.MapsLibrary;
  places?: google.maps.PlacesLibrary;
  geocoding?: google.maps.GeocodingLibrary;
  isLoading: boolean;
  isReady: boolean;
}

// Shared loader instance to prevent conflicts
let loaderInstance: Loader | null = null;

function getLoader(): Loader {
  if (!loaderInstance) {
    loaderInstance = new Loader({
      apiKey: config.googleMaps.apiKey,
      version: 'weekly',
    });
  }
  return loaderInstance;
}

export function useGoogleMaps(): UseGoogleMapsResult {
  const [maps, setMaps] = useState<google.maps.MapsLibrary>();
  const [places, setPlaces] = useState<google.maps.PlacesLibrary>();
  const [geocoding, setGeocoding] = useState<google.maps.GeocodingLibrary>();
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    (async () => {
      setIsLoading(true);
      try {
        const loader = getLoader();

        // Load all required libraries using the shared loader
        const [mapsLib, placesLib, geocodingLib] = await Promise.all([
          loader.importLibrary('maps'),
          loader.importLibrary('places'),
          loader.importLibrary('geocoding'),
        ]);

        setMaps(mapsLib);
        setPlaces(placesLib);
        setGeocoding(geocodingLib);
      } catch (error) {
        console.error('Failed to load Google Maps libraries:', error);
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  return {
    maps,
    places,
    geocoding,
    isLoading,
    isReady: Boolean(maps && places && geocoding),
  };
}
