import TeamSelection from "./TeamSelection";

export default function SeriesTeamSelection() {
  return (
    <TeamSelection
      entityType="series"
      title="Select Series Teams"
      listEndpoint="/api/series"
      teamsEndpoint="/api/series/:id/teams/"
    />
  );
}
