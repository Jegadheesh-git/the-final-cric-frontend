import { useState } from "react";
import { updatePlayingXI } from "../../../api/matches.api";


export default function UpdatePlayingXI({ matchId, teamId, squad }) {
    const [players, setPlayers] = useState([]);
    const [loading, setLoading] = useState(false);


    const toggle = (player) => {
        setPlayers((prev) =>
            prev.find((p) => p.player_id === player.id)
                ? prev.filter((p) => p.player_id !== player.id)
                : [...prev, { player_id: player.id }]
        );
    };


    const save = async () => {
        setLoading(true);
        await updatePlayingXI(matchId, {
            team_id: teamId,
            players,
        });
        setLoading(false);
    };


    return (
        <div className="p-6">
            <ul className="space-y-1">
                {squad.map((p) => (
                    <li
                        key={p.id}
                        className="border p-2 cursor-pointer"
                        onClick={() => toggle(p)}
                    >
                        {p.first_name} {p.last_name}
                    </li>
                ))}
            </ul>


            <button disabled={loading} onClick={save} className="mt-4">
                Save Playing XI
            </button>
        </div>
    );
}