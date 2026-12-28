export function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: React.ReactNode;
}) {
  // A real checkbox, so labels, forms and keys just work.
  const track = (
    <input
      type="checkbox"
      role="switch"
      className="ui-switch"
      checked={checked}
      onChange={(e) => onChange(e.target.checked)}
    />
  );

  if (!label) return track;

  return (
    <label className="flex cursor-pointer items-start gap-2 text-sm text-gray-700 dark:text-gray-200">
      {track}
      <span>{label}</span>
    </label>
  );
}
