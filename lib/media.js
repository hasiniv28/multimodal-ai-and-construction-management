export const maxFileSize = 4 * 1024 * 1024;
export const documentTypes = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
export const assistantTypes = [...documentTypes, "audio/mpeg", "audio/wav", "audio/mp4", "video/mp4"];
export const documentAccept = documentTypes.join(",");
export const assistantAccept = assistantTypes.join(",");

export function fileError(file, types) {
  if (!types.includes(file.type)) return `Unsupported file type for ${file.name}.`;
  if (!file.size || file.size > maxFileSize) return `${file.name} must be between 1 byte and 4 MB.`;
  return "";
}
