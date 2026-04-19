import { useBallInput } from "../../context/BallInputContext";

export default function ExtraSelector() {
  const { toggleExtra } = useBallInput();
  return (
    <div className="flex gap-2">
      {["wide", "no_ball", "bye", "leg_bye"].map((e) => (
        <button key={e} onClick={() => toggleExtra(e)}>
          {e}
        </button>
      ))}
    </div>
  );
}
