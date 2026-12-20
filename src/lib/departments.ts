/** Sumber tunggal daftar departemen pelayanan (form publik, validasi, tampilan admin). */
export const DEPARTMENT_OPTIONS = [
  { value: "worship", label: "Pujian & Penyembahan (Tim Musik)" },
  { value: "media", label: "Multimedia, Pencahayaan, & Siaran" },
  { value: "usher", label: "Penyambut Jemaat" },
  { value: "counseling", label: "Pendampingan Jemaat & Tim Doa" },
  { value: "kids", label: "Pelayanan Anak (Sekolah Minggu)" },
] as const;

export type DepartmentKey = (typeof DEPARTMENT_OPTIONS)[number]["value"];

export const DEPARTMENT_KEYS = DEPARTMENT_OPTIONS.map((d) => d.value) as [DepartmentKey, ...DepartmentKey[]];

export function departmentLabel(key: string): string {
  return DEPARTMENT_OPTIONS.find((d) => d.value === key)?.label ?? key;
}
