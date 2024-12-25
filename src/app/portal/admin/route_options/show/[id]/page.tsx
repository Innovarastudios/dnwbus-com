'use client';

import { useShow } from '@refinedev/core';
import { RouteOptionEntitlementsList } from '@/components/admin/route_options/RouteOptionEntitlementsList';
import { IRouteOption } from '@/types/admin';

export default function RouteOptionShow() {
  // `routeOptions` resource and the `id` will be inferred from the route.
  // Because we've defined `/routeOptions/show/:id` as the `show` action of the `routeOptions` resource.
  const {
    query: { data, isLoading },
  } = useShow<IRouteOption>();

  const routeOptionData = data?.data;

  return (
    <div>
      {isLoading && <p>Loading...</p>}
      {!isLoading && (
        <>
          <h1>{routeOptionData?.name}</h1>
          <p>
            Price: ${((routeOptionData?.price_units ?? 0) / 100).toFixed(2)}{' '}
            {routeOptionData?.price_currency}
          </p>
          <RouteOptionEntitlementsList routeOptionId={routeOptionData!.id} />
        </>
      )}
    </div>
  );
}
