import { ChevronLeft, ChevronRight } from "lucide-react";
export default function Pagination({ next, previous, onNext, onPrev }) {
  return (
    <div className="flex justify-end gap-8 mt-8">
      <button
        disabled={!previous}
        onClick={onPrev}
        className="px-4 py-2 rounded flex gap-2 hover:scale-105 transition-all duration-150 ease-in-out cursor-pointer"
      >
        <ChevronLeft />
        Previous
      </button>
      <button
        disabled={!next}
        onClick={onNext}
        className="px-4 py-2 rounded flex gap-2 hover:scale-105 transition-all duration-150 ease-in-out cursor-pointer"
      >
        Next
        <ChevronRight />
      </button>
    </div>
  );
}
