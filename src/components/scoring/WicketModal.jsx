import { useScoringStore } from "../../store/scoring.store";

export default function WicketModal() {
  const close = useScoringStore((s) => s.closeWicketModal);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center">
      <div className="bg-white p-4">
        <p>Wicket fallen</p>
        <button onClick={close}>Confirm</button>
      </div>
    </div>
  );
}
