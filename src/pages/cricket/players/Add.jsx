import AddTemplate from "../_templates/AddTemplate";
import { playerSchema } from "../../../schemas/player.schema";
import { createPlayer } from "../../../api/coredata.api";

export default function AddPlayer() {
  return (
    <AddTemplate
      title="Add Player"
      schema={playerSchema}
      createFn={createPlayer}
      redirectPath="/cricket/players"
    />
  );
}
