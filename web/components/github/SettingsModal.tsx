import type { KindCount } from "@/components/github/GithubRank";
import { isKindName } from "@/components/github/kind-name";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

type SettingsModalProps = {
  isOpen: boolean;
  /** Every kind from GET /github/kinds. */
  kinds: KindCount[];
  /** Adds the kind or replaces its description; resolves true once saved. */
  onSaveKind: (name: string, description: string) => Promise<boolean>;
  onClose: () => void;
};

const INPUT =
  "min-w-0 rounded-md border border-gray-400 bg-transparent px-2 py-1 dark:border-gray-600";
const BUTTON =
  "rounded-md border border-gray-400 px-3 py-1 disabled:opacity-40 dark:border-gray-600";

/**
 * One existing kind: its name, its description in an input, and a save button.
 *
 * @param props - { kind, onSaveKind }
 * @returns the row
 */
function KindRow({
  kind,
  onSaveKind,
}: {
  kind: KindCount;
  onSaveKind: SettingsModalProps["onSaveKind"];
}) {
  const { t } = useTranslation();
  const [description, setDescription] = useState(kind.description);

  return (
    <li className="flex items-center gap-2">
      <span className="w-32 shrink-0 break-all">{kind.name}</span>
      <input
        value={description}
        onChange={(event) => setDescription(event.target.value)}
        aria-label={`${kind.name} ${t("github_kind_description")}`}
        className={`${INPUT} flex-1`}
      />
      <button
        type="button"
        disabled={description.trim() === ""}
        onClick={() => onSaveKind(kind.name, description)}
        className={BUTTON}
      >
        {t("github_kind_save")}
      </button>
    </li>
  );
}

/**
 * The last row: a new kind's name and description, and an add button that stays off until the name is valid.
 *
 * @param props - { onSaveKind }
 * @returns the row, emptied after a successful add
 */
function NewKindRow({
  onSaveKind,
}: {
  onSaveKind: SettingsModalProps["onSaveKind"];
}) {
  const { t } = useTranslation();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const canAdd = isKindName(name) && description.trim() !== "";

  async function addKind() {
    if (!(await onSaveKind(name, description))) return;
    setName("");
    setDescription("");
  }

  return (
    <li className="flex items-center gap-2">
      <input
        value={name}
        onChange={(event) => setName(event.target.value)}
        placeholder="game"
        aria-label={t("github_kind_name")}
        className={`${INPUT} w-32 shrink-0`}
      />
      <input
        value={description}
        onChange={(event) => setDescription(event.target.value)}
        aria-label={t("github_kind_description")}
        className={`${INPUT} flex-1`}
      />
      <button
        type="button"
        disabled={!canAdd}
        onClick={addKind}
        className={BUTTON}
      >
        {t("github_kind_add")}
      </button>
    </li>
  );
}

/**
 * Native dialog for the admin's ranking settings: every kind with an editable description, and a row to add a new one.
 *
 * @param props - { isOpen, kinds, onSaveKind, onClose }
 * @returns the dialog, open whenever isOpen is true
 */
export default function SettingsModal({
  isOpen,
  kinds,
  onSaveKind,
  onClose,
}: SettingsModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const { t } = useTranslation();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) dialog.showModal();
    else if (!isOpen && dialog.open) dialog.close();
  }, [isOpen]);

  return (
    <dialog
      ref={dialogRef}
      aria-label={t("github_settings")}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) onClose();
      }}
      className="m-auto w-[95vw] max-w-xl rounded-lg bg-white p-0 text-gray-900 backdrop:bg-black/50 dark:bg-[#090909] dark:text-gray-100"
    >
      {isOpen && (
        <div className="p-6">
          <h2 className="text-lg font-bold">{t("github_settings")}</h2>
          <h3 className="mt-4 font-semibold">{t("github_settings_kinds")}</h3>
          <ul className="mt-2 flex flex-col gap-2 text-sm">
            {kinds.map((kind) => (
              <KindRow
                key={`${kind.name}:${kind.description}`}
                kind={kind}
                onSaveKind={onSaveKind}
              />
            ))}
            <NewKindRow onSaveKind={onSaveKind} />
          </ul>
          <div className="mt-4 flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="rounded px-4 py-2 text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-neutral-800"
            >
              {t("close")}
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}
