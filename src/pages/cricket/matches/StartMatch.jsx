import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getMatchDetails, startMatchInnings } from "../../../api/matches.api";


export default function StartMatch({ matchId }) {
    const navigate = useNavigate();
    const [match, setMatch] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);


    useEffect(() => {
        getMatchDetails(matchId).then((res) => {
            console.log("match data got: ", res.data);
            setMatch(res.data);
            setLoading(false);
        });
    }, [matchId]);


    const start = async () => {
        setLoading(true);
        setError(null);
        try {
            
            await startMatchInnings(matchId, {
                batting_team: match.toss.won_by,
            });


            navigate(`/cricket/matches/${matchId}/scoring`);
        } catch (e) {
            setError(e.response?.data || "Error");
            setLoading(false);
        }
    };


    if (loading) return null;


    return (
        <div className="p-6">
            {error && <div className="text-red-500 mb-2">{error}</div>}


            <button disabled={loading} onClick={start}>
                Confirm & Start Match
            </button>
        </div>
    );
}