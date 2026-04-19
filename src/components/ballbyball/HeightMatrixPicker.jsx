const ROWS = [
  "Beamer",
  "Full Toss",
  "Yorker",
  "Full",
  "Length ball",
  "Back of a length",
  "Short",
  "Half tracker",
];

const COLS = ["WOO", "OO", "OS", "MS", "LS", "DL", "WDL"];

export default function HeightMatrixPicker({
  pitchZone,
  stumpZone,
  batterHand = "RIGHT",
  onChange,
}) {
  const cols = batterHand === "LEFT" ? [...COLS].reverse() : COLS;

  const isSelected = (row, col) => pitchZone === row && stumpZone === col;

  const handleSelect = (row, col) => {
    if (isSelected(row, col)) {
      onChange(null, null);
      return;
    }
    onChange(row, col);
  };

  return (
    <div className="bg-bg-primary rounded-2xl py-3 px-3 border border-bg-secondary shadow-sm">
      <div
        className="grid gap-1"
        style={{
          gridTemplateColumns: `120px repeat(${cols.length}, minmax(32px, 1fr))`,
        }}
      >
        <div className="text-[10px] text-text-secondary py-1" />
        {cols.map((col) => {
          const colSelected = stumpZone === col;
          return (
            <div
              key={col}
              className={`text-[15px] text-center py-1 ${
                colSelected
                  ? "bg-green-600/50 rounded-sm font-semibold"
                  : "text-text-secondary"
              }`}
            >
              {col}
            </div>
          );
        })}
        {ROWS.map((row) => (
          <div key={row} className="contents">
            <div
              className={`text-[14px] pr-2 py-1 ${
                pitchZone === row
                  ? "bg-green-600/50 px-4 rounded-sm font-semibold"
                  : "text-text-secondary"
              }`}
            >
              {row}
            </div>
            {cols.map((col) => {
              const selected = isSelected(row, col);
              return (
                <button
                  key={`${row}-${col}`}
                  type="button"
                  onClick={() => handleSelect(row, col)}
                  className={`h-7 w-full border border-bg-secondary/80 rounded-sm ${
                    selected
                      ? "bg-green-600 border-green-600"
                      : "bg-bg-secondary/80 hover:bg-bg-secondary"
                  }`}
                  aria-pressed={selected}
                  title={`${row} / ${col}`}
                />
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
