'use client';

import { useShow } from '@refinedev/core';
import { ISchool } from '@/types/admin';

export default function SchoolShow() {
  // `schools` resource and the `id` will be inferred from the route.
  // Because we've defined `/schools/show/:id` as the `show` action of the `schools` resource.
  const {
    query: { data, isLoading },
  } = useShow<ISchool>();

  const schoolData = data?.data;

  return (
    <div>
      {isLoading && <p>Loading...</p>}
      {!isLoading && (
        <>
          <h1>{schoolData?.name}</h1>
          <p>{schoolData?.code}</p>
        </>
      )}
    </div>
  );
}
