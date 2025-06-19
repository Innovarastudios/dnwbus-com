import { createOrGetCustomer } from '../src/lib/quickbooks';

async function main() {
  const id = await createOrGetCustomer({
    userId: 'test',
    email: 'test@example.com',
    firstName: 'Test',
    lastName: 'User',
    phoneNumber: '555-1234',
    address: {
      line1: '1 Test St',
      city: 'Toronto',
      state: 'ON',
      postalCode: 'A1A1A1',
      country: 'CA',
    },
  });
  console.log('Customer ID:', id);
}

main();
