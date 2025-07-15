'use client';

import { useEffect, useState } from 'react';
import { FaSearch } from 'react-icons/fa';
import { TextInput } from '@mantine/core';
import { useDebouncedValue } from '@mantine/hooks';

interface TableSearchInputProps {
  value?: string;
  onChange: (value: string) => void;
  placeholder?: string;
  debounceMs?: number;
}

export function TableSearchInput({
  value = '',
  onChange,
  placeholder = 'Search...',
  debounceMs = 300,
}: TableSearchInputProps) {
  const [searchValue, setSearchValue] = useState(value);
  const [debouncedSearchValue] = useDebouncedValue(searchValue, debounceMs);

  useEffect(() => {
    onChange(debouncedSearchValue);
  }, [debouncedSearchValue, onChange]);

  return (
    <TextInput
      placeholder={placeholder}
      leftSection={<FaSearch size={16} />}
      value={searchValue}
      onChange={(event) => setSearchValue(event.currentTarget.value)}
      size="sm"
      style={{ maxWidth: 300 }}
    />
  );
}
