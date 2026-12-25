interface SelectionCheckboxProps {
  label: string;
  checked: boolean;
  partlyChecked?: boolean;
  onChange: () => void;
}

export function SelectionCheckbox({
  label,
  checked,
  partlyChecked = false,
  onChange,
}: SelectionCheckboxProps) {
  function showPartlyChecked(checkbox: HTMLInputElement | null) {
    if (checkbox) checkbox.indeterminate = partlyChecked;
  }

  return (
    <label className="flex cursor-pointer px-4 py-3">
      <input
        ref={showPartlyChecked}
        type="checkbox"
        aria-label={label}
        checked={checked}
        onChange={onChange}
        className="size-4 cursor-pointer accent-accent"
      />
    </label>
  );
}
