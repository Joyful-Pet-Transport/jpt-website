import { regions, provinces, cities, barangays } from "phil-address";

export type PlaceOption = { code: string; name: string };

// The service names its codes differently per level, so we accept all of them
type RawPlace = { code?: string; psgcCode?: string; id?: string; name: string };

function toOptions(
    list: unknown,
    sort: boolean,
    format: (name: string) => string = (name) => name,
  ): PlaceOption[] {
    const options = (list as RawPlace[])
      .map((p) => ({
        code: String(p.code ?? p.psgcCode ?? p.id ?? ""),
        name: format(p.name),
      }))
      .filter((p) => p.code && p.name);
    return sort ? options.sort((a, b) => a.name.localeCompare(b.name)) : options;
  }

function formatCityName(name: string) {
    const match = name.match(/^City of (.+)$/i);
    return match ? `${match[1]} City` : name;
  }

export async function getRegions() {
  return toOptions(await regions(), false); // keep the official order
}

export async function getProvinces(regionCode: string) {
  return toOptions(await provinces(regionCode), true);
}

export async function getCities(provinceCode: string) {
    return toOptions(await cities(provinceCode), true, formatCityName);
  }

export async function getBarangays(cityCode: string) {
  return toOptions(await barangays(cityCode), true);
}