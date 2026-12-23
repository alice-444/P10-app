import { format, parseISO } from "date-fns";

export const formatDate = (dateString: string): string => {
  try {
    if (!dateString) return "";
    const date = parseISO(dateString);
    if (isNaN(date.getTime())) return "";
    return format(date, "MMMM d, yyyy");
  } catch (error) {
    console.error("Error formatting date:", error);
    return "";
  }
};

/** Départ d'une course ; l'heure arrive en UTC, avec ou sans le "Z". */
export function getRaceStart(date?: string, time?: string): Date | null {
  if (!date) return null;
  const utcTime = time?.replace(/Z$/, "") || "00:00:00";
  const start = new Date(`${date}T${utcTime}Z`);
  return isNaN(start.getTime()) ? null : start;
}

export function formatRemainingTime(seconds: number): string {
  if (seconds <= 0 || isNaN(seconds)) return "00:00";

  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);

  return `${days}d ${hours}h ${minutes}m ${secs}s`;
}
