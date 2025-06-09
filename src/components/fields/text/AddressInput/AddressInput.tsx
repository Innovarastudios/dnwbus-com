import React, { useCallback } from 'react';
import {
  Autocomplete,
  Combobox,
  Loader,
  TextInput,
  useCombobox,
} from '@mantine/core';
import { usePlacesAutocomplete } from './hooks/usePlacesAutocomplete';
import { StructuredAddress } from './utils/googlemaps';

interface AddressInputProps {
  value: string;
  onChange: (value: string) => void;
  onSelect: (value: StructuredAddress) => void;
}

export function AddressInput({ value, onChange, onSelect }: AddressInputProps) {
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
      onChange(optionValue);
      combobox.closeDropdown();

      const item = suggestions?.find((suggestion) => {
        return suggestion.text.text === optionValue;
      });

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
    >
      <Combobox.Target>
        <TextInput
          label="Pick value or type anything"
          placeholder="Search groceries"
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
