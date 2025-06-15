import React, { useState } from 'react';
import { fn } from '@storybook/test';
import { AddressInput } from './AddressInput';

const meta = {
  title: 'Registration/AddressInput',
  component: AddressInput,
};

export default meta;

export const Default = () => {
  const [value, setValue] = useState('');
  return <AddressInput value={value} onChange={setValue} onSelect={fn()} />;
};
