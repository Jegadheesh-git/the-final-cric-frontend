import ListTemplate from "../_templates/ListTemplate";
import { listMatches, deleteMatch } from "../../../api/matches.api";
import { useNavigate } from "react-router-dom";
import { Players, Ball } from "../../../assets/icons/CricketIcons";

export default function MatchList() {
  const navigate = useNavigate();

  return (
    <ListTemplate
      title="Matches"
      fetchFn={listMatches}
      deleteFn={deleteMatch}
      getAddPath={() => "/cricket/matches/add"}
      getEditPath={(id) => `/cricket/matches/${id}/edit`}
      extraRowActions={(row) => (
        <>
          <button
            onClick={() => navigate(`/cricket/matches/${row.id}/toss`)}
            className="flex gap-2 bg-button-primary/40 px-4 items-center rounded"
          >
            <Ball />
            Toss
          </button>

          <button
            onClick={() => navigate(`/cricket/matches/${row.id}/playing-xi`)}
            className="flex gap-2 bg-button-primary/40 px-4 items-center rounded"
          >
            <Players />
            Playing XI
          </button>

          <button
          onClick={()=>navigate(`/cricket/matches/${row.id}/confirm-scoring`)}>
            Start Ball by Ball
          </button>
        </>
      )}
      columns={[
        { key: "match_label", label: "Match Detail" },
        { key: "match_type_name", label: "Match Type" },
        { key: "match_mode", label: "Mode" },
      ]}
    />
  );
}
