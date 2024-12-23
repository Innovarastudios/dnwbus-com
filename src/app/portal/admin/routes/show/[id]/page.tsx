'use client';

import { useShow } from '@refinedev/core';

type IRoute = {
  id: string;
  name: string;
  code: string;
};

export default function RouteShow() {
  // `routes` resource and the `id` will be inferred from the route.
  // Because we've defined `/routes/show/:id` as the `show` action of the `routes` resource.
  const {
    query: { data, isLoading },
  } = useShow<IRoute>();

  const routeData = data?.data;

  return (
    <div>
      {isLoading && <p>Loading...</p>}
      {!isLoading && (
        <>
          <h1>{routeData?.name}</h1>
          <p>{routeData?.code}</p>
        </>
      )}
    </div>
  );
}
