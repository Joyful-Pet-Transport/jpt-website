import { countryOptions } from "./countries";


type AddressParts = {
  street?: string;
  street2?: string;
  barangay?: string;
  city?: string;
  province_or_state?: string;
  region?: string;
  postal_code?: string;
};

export function formatAddress(address: AddressParts, countryCode: string) {
  const country =
    countryOptions.find((c) => c.value === countryCode)?.label ?? countryCode;

  return [
    address.street,
    address.street2,
    address.barangay,
    address.city,
    address.province_or_state,
    address.region,
    address.postal_code,
    country,
  ]
    .map((part) => part?.trim())
    .filter(Boolean)
    .join(", ");
}