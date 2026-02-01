import { useEffect, useState } from 'react';
import { Loader } from '@googlemaps/js-api-loader';
import { config } from '@/lib/config';

export interface UsePlacesApiResult {
  places?: google.maps.PlacesLibrary;
  isLoading: boolean;
  isReady: boolean;
}

// Shared loader instance to prevent conflicts with other Google Maps hooks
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

export function usePlacesApi(): UsePlacesApiResult {
  const [places, setPlaces] = useState<google.maps.PlacesLibrary>();
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    (async () => {
      setIsLoading(true);
      try {
        const loader = getLoader();
        const placesApi = await loader.importLibrary('places');

        setPlaces(placesApi);
      } catch (error) {
        console.error(error);
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  return {
    places,
    isLoading,
    isReady: Boolean(places),
  };
}
