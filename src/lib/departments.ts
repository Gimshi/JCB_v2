/** Sumber tunggal daftar departemen pelayanan (form publik, validasi, tampilan admin). */
export const DEPARTMENT_OPTIONS = [
  { value: "worship", label: "GMS Worship (Praise & Worship / Musik)" },
  { value: "media", label: "Multimedia, Lighting, & Broadcasting" },
  { value: "usher", label: "Usher, Greeter, & Hospitallity" },
  { value: "counseling", label: "Pastoral Care & Tim Menara Doa" },
  { value: "kids", label: "EagleKidz Children Ministry" },
] as const;

export type DepartmentKey = (typeof DEPARTMENT_OPTIONS)[number]["value"];

export const DEPARTMENT_KEYS = DEPARTMENT_OPTIONS.map((d) => d.value) as [DepartmentKey, ...DepartmentKey[]];

export function departmentLabel(key: string): string {
  return DEPARTMENT_OPTIONS.find((d) => d.value === key)?.label ?? key;
}
