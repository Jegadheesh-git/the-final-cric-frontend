export default function Modal({ open, title, onConfirm, onCancel }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center">
      <div className="bg-bg-primary p-16  w-1/3 rounded flex flex-col justify-between gap-8">
        <h3 className="mb-4 text-center text-lg">{title}</h3>
        <div className="flex justify-center gap-8">
          <button
            onClick={onConfirm}
            className="bg-bg-secondary px-8 text-lg hover:bg-red-600 transition-all duration-150 ease-in-out rounded"
          >
            Yes
          </button>
          <button
            onClick={onCancel}
            className="text-lg px-8 hover:bg-gray-600 rounded transition-all duration-150 ease-in-out"
          >
            No
          </button>
        </div>
      </div>
    </div>
  );
}
