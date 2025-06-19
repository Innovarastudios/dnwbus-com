# QuickBooks Integration

This project uses the [`node-quickbooks`](https://www.npmjs.com/package/node-quickbooks) package to create customer records in QuickBooks when parents submit their profile information.

## Configuration

Create a `.env.local` file and add the following variables:

```
QB_ENVIRONMENT=mock            # or 'sandbox' / 'production'
QB_CLIENT_ID=your-client-id
QB_CLIENT_SECRET=your-client-secret
QB_REDIRECT_URI=http://localhost:3000/api/auth/callback
QB_COMPANY_ID=your-company-id
```

Set `QB_ENVIRONMENT` to `mock` to disable real API calls. A fake customer ID will be generated which allows the test script to run without credentials.

## Testing

Run the QuickBooks integration test:

```
pnpm qb:test
```

When using the mock environment the script simply prints a generated customer id. To test against the real API provide your OAuth credentials and set `QB_ENVIRONMENT` to `sandbox` or `production`.
