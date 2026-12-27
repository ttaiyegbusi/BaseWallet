import { Check } from "lucide-react";
import { useId } from "react";
import { ActionModal, modalPrimaryButton } from "@/components/modal";

interface ActionDoneProps {
  title: string;
  description: string;
  /** Says what didn't really happen, until the action is connected. */
  note: string;
  onClose: () => void;
}

/** Takes the place of an action's modal once the user has finished it. */
export function ActionDone({
  title,
  description,
  note,
  onClose,
}: ActionDoneProps) {
  const noteId = useId();
  return (
    <ActionModal
      title={title}
      description={description}
      Icon={Check}
      tone="done"
      onClose={onClose}
      footer={
        <button
          type="button"
          data-start-focus
          aria-describedby={noteId}
          onClick={onClose}
          className={modalPrimaryButton}
        >
          Done
        </button>
      }
    >
      <p
        id={noteId}
        className="mt-4 rounded-xl bg-notice-soft px-3 py-2 text-[13px] text-notice-text"
      >
        {note}
      </p>
    </ActionModal>
  );
}
