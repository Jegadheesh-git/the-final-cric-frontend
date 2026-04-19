import { useEffect, useRef } from "react";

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

const HEIGHTS = [
  "Head",
  "Shoulder",
  "Chest",
  "Waist",
  "Thigh",
  "Knee",
  "Shin",
  "Yorker",
];

export default function ZoneMatrixPicker({
  pitchZone,
  stumpZone,
  heightZone,
  batterStumpZone,
  batterHand = "RIGHT",
  activeMatrix = "pitch",
  onActiveMatrixChange,
  onChange,
}) {
  const switchTimerRef = useRef(null);
  const cols = batterHand === "LEFT" ? [...COLS].reverse() : COLS;
  const hasPitchSelection = Boolean(pitchZone && stumpZone);
  const hasHeightSelection = Boolean(heightZone && batterStumpZone);
  const activeToggleClass = "bg-[#41264E] text-white shadow-sm";
  const inactiveToggleClass = "text-text-secondary";

  useEffect(() => {
    return () => {
      if (switchTimerRef.current) {
        clearTimeout(switchTimerRef.current);
      }
    };
  }, []);

  const isPitchSelected = (row, col) => pitchZone === row && stumpZone === col;
  const isHeightSelected =
    (row, col) => heightZone === row && batterStumpZone === col;

  const handlePitchSelect = (row, col) => {
    if (isPitchSelected(row, col)) {
      if (switchTimerRef.current) {
        clearTimeout(switchTimerRef.current);
        switchTimerRef.current = null;
      }
      onChange(null, null, heightZone, batterStumpZone);
      onActiveMatrixChange?.("pitch");
      return;
    }
    onChange(row, col, heightZone, batterStumpZone);
    if (switchTimerRef.current) {
      clearTimeout(switchTimerRef.current);
    }
    switchTimerRef.current = setTimeout(() => {
      onActiveMatrixChange?.("height");
      switchTimerRef.current = null;
    }, 1000);
  };

  const handleHeightSelect = (row, col) => {
    if (isHeightSelected(row, col)) {
      onChange(pitchZone, stumpZone, null, null);
      return;
    }
    onChange(pitchZone, stumpZone, row, col);
  };

  const renderMatrix = ({
    rows,
    selectedRow,
    selectedCol,
    isSelected,
    onSelect,
  }) => (
    <div className="bg-bg-primary rounded-2xl py-3 px-3 border border-bg-secondary shadow-sm">
      <div
        className="grid gap-1"
        style={{
          gridTemplateColumns: `80px repeat(${cols.length}, minmax(32px, 1fr))`,
        }}
      >
        <div className="text-[6px] text-text-secondary py-1" />
        {cols.map((col) => {
          const colHighlighted = selectedCol === col;
          return (
            <div
              key={col}
              className={`text-[8px] text-center py-1 ${
                colHighlighted
                  ? "bg-green-600/50 rounded-sm font-semibold"
                  : "text-text-secondary"
              }`}
            >
              {col}
            </div>
          );
        })}
        {rows.map((row) => (
          <div key={row} className="contents">
            <div
              className={`text-[10px] pr-2 py-1 ${
                selectedRow === row
                  ? "bg-green-600/50 pl-1 rounded-sm font-semibold"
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
                  onClick={() => onSelect(row, col)}
                  className={`h-8 w-full border border-bg-secondary/80 rounded-sm ${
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

  return (
    <div className="w-full space-y-3">
      <div className="flex gap-2 rounded-xl bg-bg-secondary/50 p-1">
        <button
          type="button"
          onClick={() => onActiveMatrixChange?.("pitch")}
          className={`flex-1 rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
            activeMatrix === "pitch"
              ? activeToggleClass
              : inactiveToggleClass
          }`}
        >
          <div>Pitch / Stump</div>
          {hasPitchSelection && (
            <div className="mt-1 text-[10px] font-normal text-white/85">
              {pitchZone}, {stumpZone}
            </div>
          )}
        </button>
        <button
          type="button"
          onClick={() => hasPitchSelection && onActiveMatrixChange?.("height")}
          disabled={!hasPitchSelection}
          className={`flex-1 rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
            activeMatrix === "height"
              ? activeToggleClass
              : inactiveToggleClass
          } ${!hasPitchSelection ? "cursor-not-allowed opacity-50" : ""}`}
        >
          <div>Height / Batter Stump</div>
          {hasHeightSelection && (
            <div className="mt-1 text-[10px] font-normal text-white/85">
              {heightZone}, {batterStumpZone}
            </div>
          )}
        </button>
      </div>

      {activeMatrix === "height"
        ? renderMatrix({
            rows: HEIGHTS,
            selectedRow: heightZone,
            selectedCol: batterStumpZone,
            isSelected: isHeightSelected,
            onSelect: handleHeightSelect,
          })
        : renderMatrix({
            rows: ROWS,
            selectedRow: pitchZone,
            selectedCol: stumpZone,
            isSelected: isPitchSelected,
            onSelect: handlePitchSelect,
          })}
    </div>
  );
}
