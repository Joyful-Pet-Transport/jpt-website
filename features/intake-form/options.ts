import type { Option } from "@/components/elements/input/SelectInput/Options";

export const speciesOptions: Option[] = [
  { label: "Feline (Cat)", value: "feline" },
  { label: "Canine (Dog)", value: "canine" },
];

export const sexOptions: Option[] = [
  { label: "Male (Intact)", value: "male_intact" },
  { label: "Male (Neutered)", value: "male_neutered" },
  { label: "Female (Intact)", value: "female_intact" },
  { label: "Female (Spayed)", value: "female_spayed" },
];

export const yesNoOptions: Option[] = [
  { label: "Yes", value: "yes" },
  { label: "No", value: "no" },
];

export const referralOptions: Option[] = [
  { label: "Personal referral", value: "personal" },
  { label: "Social media", value: "social" },
  { label: "Veterinary clinic", value: "vet" },
  { label: "Others", value: "other" },
];

export const platformOptions: Option[] = [
  { label: "TikTok", value: "tiktok" },
  { label: "YouTube", value: "youtube" },
  { label: "Facebook", value: "facebook" },
  { label: "Instagram", value: "instagram" },
  { label: "Google", value: "google" },
];

// "male_intact" -> "Male (Intact)"
export function labelFor(options: Option[], value: string) {
  return options.find((o) => o.value === value)?.label ?? value;
}