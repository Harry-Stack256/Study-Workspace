
import { fileTypeFromFile } from "file-type";

export function isNil(value) {
  return value == null;
}

 export async function classify(filePath) {
  const type = await fileTypeFromFile(filePath);   // { ext: "mp4", mime: "video/mp4" } or undefined
  if (!type) return "unknown";                     // e.g. plain text has no signature
  if (type.mime.startsWith("video/")) return "video";
  if (type.mime === "application/pdf") return "document";
  return "other";
}