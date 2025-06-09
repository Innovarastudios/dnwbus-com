import { useEffect, useState } from 'react';
import { Loader } from '@googlemaps/js-api-loader';
import { config } from '@/lib/config';

export interface UsePlacesApiResult {
  places?: google.maps.PlacesLibrary;
  isLoading: boolean;
  isReady: boolean;
}

export function usePlacesApi(): UsePlacesApiResult {
  const [places, setPlaces] = useState<google.maps.PlacesLibrary>();
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    (async () => {
      setIsLoading(true);
      try {
        const loader = new Loader({
          apiKey: config.googleMaps.apiKey,
          version: 'weekly',
          libraries: ['places'],
        });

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
