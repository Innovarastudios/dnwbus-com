export interface StructuredAddress {
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  zip: string;
  country: string;
}

/**
 * The logic for extracting these components is based on the example at:
 * https://developers.google.com/maps/documentation/javascript/examples/places-autocomplete-addressform
 */
export function getStructuredAddressComponents(
  addressComponents: google.maps.places.AddressComponent[],
): StructuredAddress {
  const address: StructuredAddress = {
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    zip: '',
    country: '',
  };

  for (const component of addressComponents) {
    switch (component.types[0]) {
      case 'street_number': {
        address.addressLine1 = `${component.longText} ${address.addressLine1}`;
        break;
      }

      case 'route': {
        address.addressLine1 += component.shortText;
        break;
      }

      case 'postal_code': {
        address.zip = `${component.longText}${address.zip}`;
        break;
      }

      case 'postal_code_suffix': {
        address.zip = `${address.zip}-${component.longText}`;
        break;
      }

      case 'locality':
        address.city = component.longText!;
        break;

      case 'administrative_area_level_1': {
        address.state = component.shortText!;
        break;
      }

      case 'country':
        address.country = component.longText!;
        break;
    }
  }

  return address;
}
