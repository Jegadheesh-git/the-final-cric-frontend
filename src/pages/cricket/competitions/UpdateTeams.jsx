import { useState } from "react";
import SelectList from "../../../components/common/SelectList";
import { updateCompetitionTeams } from "../../../api/competitions.api";


export default function UpdateTeams({ competitionId, allTeams }) {
  const [available, setAvailable] = useState(allTeams);
  const [selected, setSelected] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const add = (team) => {
    setAvailable((a) => a.filter((t) => t.id !== team.id));
    setSelected((s) => [...s, team]);
  };

  const remove = (team) => {
    setSelected((s) => s.filter((t) => t.id !== team.id));
    setAvailable((a) => [...a, team]);
  };

  const save = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await updateCompetitionTeams(
        competitionId,
        selected.map((t) => t.id),
      );
      setSelected(res.data.teams);
    } catch (e) {
      setError(e.response?.data || "Error");
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="p-6">
      <p>Hi</p>
      <SelectList
        availableItems={available}
        selectedItems={selected}
        getLabel={(t) => t.name}
        onAdd={add}
        onRemove={remove}
      />

      {error && <div className="mt-2 text-red-500">{error}</div>}

      <button disabled={loading} onClick={save} className="mt-4">
        Save
      </button>
    </div>
  );
}