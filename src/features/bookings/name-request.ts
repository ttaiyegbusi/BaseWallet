import type { FieldErrors } from "@/features/travellers/validate";
import type { Booking } from "./types";

export const DOCUMENT_TYPES = ".pdf,.jpg,.jpeg,.png";
const MAX_DOCUMENT_BYTES = 5 * 1024 * 1024;

/** Empty until the user fills it in. */
export interface NameRequest {
  passengerId: string;
  name: string;
  document: Pick<File, "name" | "size"> | null;
}

export const tidyName = (name: string) => name.trim().replace(/\s+/g, " ");

function documentError(document: NameRequest["document"]): string | null {
  if (!document) return "Upload a copy of the passport";
  const name = document.name.toLowerCase();
  if (!DOCUMENT_TYPES.split(",").some((ending) => name.endsWith(ending))) {
    return "Choose a PDF, JPG or PNG file";
  }
  return document.size > MAX_DOCUMENT_BYTES
    ? "Choose a file smaller than 5 MB"
    : null;
}

export function validateNameRequest(
  { passengers }: Pick<Booking, "passengers">,
  request: NameRequest,
): FieldErrors {
  const errors: FieldErrors = {};
  const passenger = passengers.find(({ id }) => id === request.passengerId);
  if (!passenger) errors.passenger = "Select a passenger";

  const name = tidyName(request.name);
  if (!name.includes(" ")) {
    errors.name = "Enter a first name and surname";
  } else if (name === passenger?.fullName) {
    errors.name = "This is the name already on the booking";
  }

  const fileError = documentError(request.document);
  if (fileError) errors.document = fileError;
  return errors;
}
