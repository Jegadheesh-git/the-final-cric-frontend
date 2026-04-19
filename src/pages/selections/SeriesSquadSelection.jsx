import SquadSelection from "./SquadSelection";

export default function SeriesSquadSelection() {
  return (
    <SquadSelection
      entityType="series"
      title="Select Series Squad"
      teamsEndpoint="/api/series/:id/teams/"
      squadEndpoint="/api/competition-teams/:id/squad/"
    />
  );
}
