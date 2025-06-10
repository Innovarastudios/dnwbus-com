'use client';

import { useShow } from '@refinedev/core';
import { IUser } from '@/types/admin';

export default function UserShow() {
  const {
    query: { data, isLoading },
  } = useShow<IUser>();

  if (isLoading) {
    return <p>Loading...</p>;
  }

  const { id, email, first_name, last_name, prefix, phone_number, roles } =
    data?.data || {};

  return (
    <div>
      {isLoading && <p>Loading...</p>}
      {!isLoading && (
        <>
          <h1>
            {first_name} {last_name} ({email})
          </h1>
          <p>
            <strong>ID:</strong> {id}
          </p>
          <p>
            <strong>Prefix:</strong> {prefix}
          </p>
          <p>
            <strong>Phone Number:</strong> {phone_number}
          </p>
          <p>
            <strong>Roles:</strong> {roles?.join(', ')}
          </p>
        </>
      )}
    </div>
  );
}
