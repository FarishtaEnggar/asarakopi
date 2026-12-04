export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export function fileUrl(id: string): string {
  return `${BASE_PATH}/api/files/${id}`;
}
