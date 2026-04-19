import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { updateToss } from "../../../api/matches.api";


export default function UpdateToss({ matchId, team1, team2 }) {
    const navigate = useNavigate();


    const [wonBy, setWonBy] = useState(null);
    const [decision, setDecision] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);


    const save = async () => {
        if (!wonBy || !decision) return;


        setLoading(true);
        setError(null);
        try {
            await updateToss(matchId, {
                won_by: wonBy,
                decision,
            });


            navigate(`/cricket/matches/${matchId}/confirm-xi`);
        } catch (e) {
            setError(e.response?.data || "Error");
        } finally {
            setLoading(false);
        }
    };
    return (
        <div className="p-6">
            <h2 className="mb-4">Update Toss</h2>


            <div className="mb-4">
                <p className="mb-2">Toss won by</p>
                <button onClick={() => setWonBy(team1.id)}>{team1.name}</button>
                <button onClick={() => setWonBy(team2.id)}>{team2.name}</button>
            </div>


            <div className="mb-4">
                <p className="mb-2">Decision</p>
                <button onClick={() => setDecision("BAT")}>BAT</button>
                <button onClick={() => setDecision("BOWL")}>BOWL</button>
            </div>


            {error && <div className="text-red-500 mb-2">{error}</div>}


            <button disabled={loading} onClick={save}>
                Save Toss
            </button>
        </div>
    );
}