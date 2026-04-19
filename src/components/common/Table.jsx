

export default function Table({ columns, data, rowActions }) {
  if (!data?.results?.length) {
    return <div>No data</div>;
  }

  return (
    <div className="h-96 overflow-auto rounded-lg pr-2">
      <table className="w-full text-left text-sm">
        <thead className="border-b-2 border-gray-800 bg-table-header">
          <tr>
            {columns.map((col) => (
              <th
                key={col.key}
                className="border border-bg-main p-2 px-8 text-left text-sm opacity-70"
              >
                {col.label}
              </th>
            ))}
            <th className="border border-bg-main p-2 text-right opacity-70 px-8">
              Actions
            </th>
          </tr>
        </thead>

        <tbody>
          {data.results.map((row) => (
            <tr key={row.id} className="bg-table-row">
              {columns.map((col) => (
                <td key={col.key} className="border-b-2 border-bg-main px-8 py-4">
                  {row[col.key] ?? "-"}
                </td>
              ))}
              <td className="border-b-2 border-bg-main py-4 px-8 flex justify-end items-center">{rowActions(row)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
