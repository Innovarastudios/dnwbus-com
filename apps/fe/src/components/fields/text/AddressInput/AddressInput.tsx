import React, { useCallback } from 'react';
import { Combobox, Loader, useCombobox } from '@mantine/core';
import { TextInput } from '@/components/inputs';
import {
  GeocodedAddress,
  usePlacesAutocomplete,
} from './hooks/usePlacesAutocomplete';

interface AddressInputProps {
  value: string;
  onChange: (value: string) => void;
  onSelect: (value: GeocodedAddress) => void;
  disabled?: boolean;
}

export function AddressInput({
  value,
  onChange,
  onSelect,
  disabled = false,
}: AddressInputProps) {
  const {
    suggestions,
    fetchSuggestions,
    isReady,
    selectSuggestion,
    isLoading,
  } = usePlacesAutocomplete();

  const combobox = useCombobox();

  const handleOptionSubmit = useCallback(
    async (optionValue: string) => {
      combobox.closeDropdown();

      const item = suggestions?.find((suggestion) => {
        return suggestion.text.text === optionValue;
      });

      onChange(item?.text.text ?? optionValue);

      if (item) {
        const structured = await selectSuggestion(item);
        onSelect(structured);
      }
    },
    [suggestions, onChange, combobox, onSelect, selectSuggestion],
  );

  const isEmpty = isReady && !isLoading && suggestions?.length === 0;

  return (
    <Combobox
      onOptionSubmit={handleOptionSubmit}
      withinPortal={false}
      store={combobox}
      disabled={disabled}
    >
      <Combobox.Target>
        <TextInput
          placeholder="123 Main St"
          value={value}
          onChange={(event) => {
            onChange(event.currentTarget.value);
            fetchSuggestions(event.currentTarget.value);
            combobox.resetSelectedOption();
            combobox.openDropdown();
          }}
          onClick={() => combobox.openDropdown()}
          onFocus={() => {
            combobox.openDropdown();
            if (suggestions == null) {
              fetchSuggestions(value);
            }
          }}
          onBlur={() => combobox.closeDropdown()}
          rightSection={isLoading && <Loader size={18} />}
          disabled={disabled}
        />
      </Combobox.Target>

      <Combobox.Dropdown>
        <Combobox.Options>
          {suggestions?.map((suggestion) => (
            <Combobox.Option
              value={suggestion.text.text}
              key={suggestion.text.text}
            >
              {suggestion.text.text}
            </Combobox.Option>
          ))}
          {isEmpty && <Combobox.Empty>No results found</Combobox.Empty>}
        </Combobox.Options>
      </Combobox.Dropdown>
    </Combobox>
  );
}
