import { useState } from "react";
import SelectList from "../../../components/common/SelectList";
import { updateCompetitionSquad } from "../../../api/competitions.api";


export default function UpdateSquad({ competitionTeamId, allPlayers }) {
  const [available, setAvailable] = useState(allPlayers);
  const [selected, setSelected] = useState([]);
  const [loading, setLoading] = useState(false);

  const add = (player) => {
    setAvailable((a) => a.filter((p) => p.id !== player.id));
    setSelected((s) => [...s, player]);
  };

  const remove = (player) => {
    setSelected((s) => s.filter((p) => p.id !== player.id));
    setAvailable((a) => [...a, player]);
  };

  const save = async () => {
    setLoading(true);
    await updateCompetitionSquad(
      competitionTeamId,
      selected.map((p) => p.id),
    );
    setLoading(false);
  };

  return (
    <div className="p-6">
      <SelectList
        availableItems={available}
        selectedItems={selected}
        getLabel={(p) => `${p.first_name} ${p.last_name}`}
        onAdd={add}
        onRemove={remove}
      />
      <button disabled={loading} onClick={save} className="mt-4">
        Save
      </button>
    </div>
  );
}