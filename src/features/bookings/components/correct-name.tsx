import { CircleUserRound } from "lucide-react";
import { type FormEvent, useId, useRef, useState } from "react";
import {
  ActionModal,
  modalPrimaryButton,
  modalSecondaryButton,
} from "@/components/modal";
import {
  FileField,
  SelectField,
  TextField,
} from "@/features/travellers/components/fields";
import type { FieldErrors } from "@/features/travellers/validate";
import { DOCUMENT_TYPES, tidyName, validateNameRequest } from "../name-request";
import type { Booking } from "../types";
import { useBookingChanges } from "../use-booking-changes";
import { ActionDone } from "./action-done";

interface CorrectNameProps {
  booking: Booking;
  onClose: () => void;
}

export function CorrectName({ booking, onClose }: CorrectNameProps) {
  const { changes, saveChanges } = useBookingChanges(booking);
  const formId = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const [passengerId, setPassengerId] = useState("");
  const [name, setName] = useState("");
  const [document, setDocument] = useState<File | null>(null);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [isDone, setIsDone] = useState(false);

  const clearError = (field: string) =>
    setErrors((current) => ({ ...current, [field]: "" }));

  function send(event: FormEvent) {
    event.preventDefault();
    const found = validateNameRequest(booking, { passengerId, name, document });
    setErrors(found);
    const [firstField] = ["passenger", "name", "document"].filter(
      (field) => found[field],
    );
    if (firstField) {
      formRef.current
        ?.querySelector<HTMLElement>(
          `[data-field="${firstField}"] :is(input, select)`,
        )
        ?.focus();
      return;
    }
    saveChanges({
      nameRequests: { ...changes.nameRequests, [passengerId]: tidyName(name) },
    });
    setIsDone(true);
  }

  if (isDone) {
    return (
      <ActionDone
        title="Request sent"
        description={`We've asked for the name to be changed to ${tidyName(name)}. The name on the booking stays the same until the airline agrees.`}
        note="This is a preview. Requests aren't connected yet, so the airline hasn't been told and your document hasn't been uploaded."
        onClose={onClose}
      />
    );
  }

  return (
    <ActionModal
      title="Request a name correction"
      description="Names must match passports exactly. Small fixes, up to 3 letters are usually free."
      Icon={CircleUserRound}
      onClose={onClose}
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className={modalSecondaryButton}
          >
            Cancel
          </button>
          <button type="submit" form={formId} className={modalPrimaryButton}>
            Send request
          </button>
        </>
      }
    >
      <form
        ref={formRef}
        id={formId}
        noValidate
        onSubmit={send}
        className="mt-3 flex flex-col gap-3"
      >
        <div data-field="passenger">
          <SelectField
            label="Passenger"
            placeholder="Select Passenger"
            value={passengerId}
            options={booking.passengers.map(({ id, fullName }) => ({
              value: id,
              name: fullName,
            }))}
            error={errors.passenger}
            onChange={(value) => {
              setPassengerId(value);
              clearError("passenger");
            }}
          />
        </div>
        <div data-field="name">
          <TextField
            label="Name exactly as on the passport"
            placeholder="Enter name"
            value={name}
            error={errors.name}
            onChange={(value) => {
              setName(value);
              clearError("name");
            }}
          />
        </div>
        <div data-field="document">
          <FileField
            label="Upload Document"
            placeholder="Click or Drag to upload Document"
            accept={DOCUMENT_TYPES}
            value={document}
            error={errors.document}
            onChange={(value) => {
              setDocument(value);
              clearError("document");
            }}
          />
        </div>
      </form>
    </ActionModal>
  );
}
