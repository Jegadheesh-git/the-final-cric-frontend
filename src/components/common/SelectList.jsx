export default function SelectList({
  availableItems,
  selectedItems,
  getLabel,
  onAdd,
  onRemove,
}) {
  return (
    <div className="grid md:grid-cols-2 gap-6">
      {/* Available Items */}
      <div className="bg-bg-primary rounded-xl border border-bg-secondary shadow-lg overflow-hidden">
        <div className="bg-bg-secondary px-6 py-4 border-b border-bg-main">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-text-primary flex items-center gap-2">
              <svg
                className="w-5 h-5 text-blue-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 10h16M4 14h16M4 18h16"
                />
              </svg>
              Available
            </h3>
            <span className="px-3 py-1 bg-bg-main rounded-full text-sm text-text-secondary">
              {availableItems.length}
            </span>
          </div>
        </div>

        <div className="p-4 max-h-96 overflow-y-auto">
          {availableItems.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-bg-secondary rounded-full flex items-center justify-center mx-auto mb-4">
                <svg
                  className="w-8 h-8 text-text-secondary"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
                  />
                </svg>
              </div>
              <p className="text-text-secondary text-sm">No items available</p>
            </div>
          ) : (
            <ul className="space-y-2">
              {availableItems.map((item) => (
                <li
                  key={item.id}
                  onClick={() => onAdd(item)}
                  className="group cursor-pointer p-3 rounded-lg bg-bg-secondary border border-bg-main hover:border-button-primary/50 hover:bg-bg-main transition-all duration-200 flex items-center justify-between"
                >
                  <span className="text-text-primary group-hover:text-text-primary transition-colors">
                    {getLabel(item)}
                  </span>
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                    <svg
                      className="w-5 h-5 text-emerald-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                      />
                    </svg>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Selected Items */}
      <div className="bg-bg-primary rounded-xl border border-bg-secondary shadow-lg overflow-hidden">
        <div className="bg-gradient-to-r from-purple-500/10 to-blue-500/10 px-6 py-4 border-b border-purple-500/20">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-text-primary flex items-center gap-2">
              <svg
                className="w-5 h-5 text-purple-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              Selected
            </h3>
            <span className="px-3 py-1 bg-purple-500/20 rounded-full text-sm text-purple-400 border border-purple-500/30">
              {selectedItems.length}
            </span>
          </div>
        </div>

        <div className="p-4 max-h-96 overflow-y-auto">
          {selectedItems.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-bg-secondary rounded-full flex items-center justify-center mx-auto mb-4">
                <svg
                  className="w-8 h-8 text-text-secondary"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                  />
                </svg>
              </div>
              <p className="text-text-secondary text-sm">No items selected</p>
              <p className="text-text-secondary text-xs mt-1">
                Click items from available list to add
              </p>
            </div>
          ) : (
            <ul className="space-y-2">
              {selectedItems.map((item) => (
                <li
                  key={item.id}
                  onClick={() => onRemove(item)}
                  className="group cursor-pointer p-3 rounded-lg bg-purple-500/10 border border-purple-500/30 hover:border-red-500/50 hover:bg-red-500/10 transition-all duration-200 flex items-center justify-between"
                >
                  <span className="text-text-primary group-hover:text-text-primary transition-colors">
                    {getLabel(item)}
                  </span>
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                    <svg
                      className="w-5 h-5 text-red-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
