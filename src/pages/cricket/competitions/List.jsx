import { useNavigate } from "react-router-dom";
import ListTemplate from "../_templates/ListTemplate";
import {
  listCompetitions,
  deleteCompetition,
} from "../../../api/competitions.api";
import { Players, TwoBats } from "../../../assets/icons/CricketIcons";

export default function CompetitionList() {
  const navigate = useNavigate();
  return (
    <ListTemplate
      title="Competitions"
      fetchFn={listCompetitions}
      deleteFn={deleteCompetition}
      getAddPath={() => "/cricket/competitions/add"}
      getEditPath={(id) => `/cricket/competitions/${id}/edit`}
      extraRowActions={(row) => (
        <>
          <button
            onClick={() => navigate(`/cricket/competitions/${row.id}/teams`)}
            className="flex gap-2 bg-button-primary/40 px-4 items-center rounded"
          >
            <TwoBats />
            Teams
          </button>

          <button
            onClick={() => navigate(`/cricket/competitions/${row.id}/squads`)}
            className="flex gap-2 bg-button-primary/40 px-4 items-center rounded"
          >
            <Players />
            Squads
          </button>
        </>
      )}
      columns={[
        { key: "id", label: "Id" },
        { key: "name", label: "Name" },
        { key: "start_date", label: "Start Date" },
        { key: "end_date", label: "End Date" },
      ]}
    />
  );
}
