import { useBallInput } from "../../context/BallInputContext";

export default function RunSelector() {
  const { setBatsmanRuns } = useBallInput();
  return (
    <div className="flex gap-2">
      {[0, 1, 2, 3, 4, 6].map((r) => (
        <button key={r} onClick={() => setBatsmanRuns(r)}>
          {r}
        </button>
      ))}
    </div>
  );
}
