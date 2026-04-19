import AddTemplate from "../_templates/AddTemplate";
import { matchSchema } from "../../../schemas/match.schema";
import { createMatch } from "../../../api/matches.api";

export default function AddMatch() {
  return (
    <AddTemplate
      title="Add Match"
      schema={matchSchema}
      createFn={createMatch}
      redirectPath="/cricket/matches"
    />
  );
}
