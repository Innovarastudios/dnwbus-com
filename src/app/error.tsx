'use client';

import {
  AppRouterErrorProps,
  appRouterSsrErrorHandler,
} from '@highlight-run/next/ssr';

export default appRouterSsrErrorHandler(
  ({ error, reset }: AppRouterErrorProps) => {
    console.error(error);

    return (
      <div>
        <h2>Something went wrong!</h2>
        <button onClick={() => reset()}>Try again</button>
      </div>
    );
  },
);
