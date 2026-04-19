import { useEffect, useState } from "react";
import { CirclePlus, SquarePen, Trash2, ShieldBan } from "lucide-react";

import Table from "../../../components/common/Table";
import Pagination from "../../../components/common/Pagination";
import Modal from "../../../components/common/Modal";

export default function ListTemplate({
  title,
  columns,
  fetchFn,
  deleteFn,
  getEditPath,
  getAddPath,
  extraRowActions,
}) {
  const [data, setData] = useState(null);
  const [page, setPage] = useState(1);
  const [deleteId, setDeleteId] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    fetchFn(page)
      .then((res) => {
  
        setData(res.data)
      })
      .finally(() => setLoading(false));
  }, [page, fetchFn]);

  const refresh = () => {
    fetchFn(page).then((res) => setData(res.data));
  };

  return (
    <div className="p-6">
      <div className="flex justify-between mb-16">
        <h2 className="text-xl">{title} Data</h2>
        <a
          href={getAddPath()}
          className="bg-button-primary px-4 py-2 rounded-md flex gap-4"
        >
          <CirclePlus />
          Add {title}
        </a>
      </div>

      {loading && <div>Loading...</div>}

      {!loading && (
        <div>
          <Table
            columns={columns}
            data={data}
            rowActions={(row) => (
              <div className="flex flex-end gap-4">
                {extraRowActions && extraRowActions(row)}

                {!row.is_locked ? (
                  <>
                    <a href={getEditPath(row.id)}>
                      <button disabled={row.is_locked}>
                        <SquarePen className="w-5 text-gray-100 hover:text-purple-400 hover:drop-shadow-[0_0_2px_#a855f7] transition-all duration-300 ease-linear" />
                      </button>
                    </a>

                    <button
                      disabled={row.is_locked}
                      onClick={() => setDeleteId(row.id)}
                    >
                      <Trash2 className="w-5 text-gray-100 hover:text-red-400 hover:drop-shadow-[0_0_2px_#a855f7] transition-all duration-300 ease-linear" />
                    </button>
                  </>
                ) : (
                    <>
                      <ShieldBan className="w-5" />
                    </>
                )}
              </div>
            )}
          />

          <Pagination
            next={data?.next}
            previous={data?.previous}
            onNext={() => setPage((p) => p + 1)}
            onPrev={() => setPage((p) => p - 1)}
          />
        </div>
      )}

      <Modal
        open={!!deleteId}
        title="Are you sure to delete this entry? "
        onConfirm={async () => {
          await deleteFn(deleteId);
          setDeleteId(null);
          refresh();
        }}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
