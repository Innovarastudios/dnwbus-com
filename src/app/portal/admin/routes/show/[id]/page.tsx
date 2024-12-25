'use client';

import { useShow } from '@refinedev/core';
import { RouteRunsList } from '@/components/admin/route_runs/RouteRunsList';
import { IRoute } from '@/types/admin';

export default function RouteShow() {
  // `routes` resource and the `id` will be inferred from the route.
  // Because we've defined `/routes/show/:id` as the `show` action of the `routes` resource.
  const {
    query: { data, isLoading },
  } = useShow<IRoute>();

  if (isLoading) {
    return <p>Loading...</p>;
  }

  const {
    data: { name, code, id },
  } = data!;

  return (
    <div>
      {isLoading && <p>Loading...</p>}
      {!isLoading && (
        <>
          <h1>{name}</h1>
          <p>{code}</p>
          <RouteRunsList routeId={id} />
        </>
      )}
    </div>
  );
}
