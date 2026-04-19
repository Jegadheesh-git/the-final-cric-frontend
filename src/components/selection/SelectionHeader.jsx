export default function SelectionHeader({
  title,
  onSave,
  onCancel,
  saving,
  disabled,
}) {
  return (
    <div className="flex justify-between items-center p-4 border-b">
      <h2 className="text-lg">{title}</h2>

      <div className="flex gap-3">
        <button onClick={onCancel}>Cancel</button>
        <button disabled={disabled || saving} onClick={onSave}>
          {saving ? "Saving..." : "Save"}
        </button>
      </div>
    </div>
  );
}
