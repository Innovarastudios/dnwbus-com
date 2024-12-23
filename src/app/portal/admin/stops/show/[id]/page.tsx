'use client';

import { useShow } from '@refinedev/core';

interface IStop {
  id: number;
  address: string;
  lat: string;
  lon: string;
}

export default function StopShow() {
  // `stops` resource and the `id` will be inferred from the route.
  // Because we've defined `/stops/show/:id` as the `show` action of the `stops` resource.
  const {
    query: { data, isLoading },
  } = useShow<IStop>();

  const stopData = data?.data;

  return (
    <div>
      {isLoading && <p>Loading...</p>}
      {!isLoading && (
        <>
          <h1>{stopData?.address}</h1>
          <p>Lat: {stopData?.lat}</p>
          <p>Lon: {stopData?.lon}</p>
        </>
      )}
    </div>
  );
}
