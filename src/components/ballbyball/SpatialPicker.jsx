import CricketFieldEngine from "../../field-engine/CricketFieldEngine";
import { useState, useEffect } from "react";

const FIELDING_POSITIONS = [
  "Backward Point",
  "Backward Square Leg",
  "Bowler",
  "Close Catching",
  "Cover",
  "Cover Point",
  "Deep Backward square leg",
  "Deep Backward Square",
  "Deep Backward Square Leg",
  "Deep Cover",
  "Deep Cover (in circle)",
  "Deep Extra Cover",
  "Deep Fine Leg",
  "Deep Mid On",
  "Deep Mid Wicket",
  "Deep Point",
  "Deep Point (inside circle)",
  "Deep Square Leg",
  "Extra Cover",
  "Fine Third",
  "Fine Third Man",
  "Fly Slip",
  "Gully",
  "Leg Gully",
  "Leg Slip",
  "Long Off",
  "Long On",
  "Long Stop",
  "Mid Off",
  "Mid On",
  "Mid Wicket",
  "Mid Wicket (deep inner)",
  "Point",
  "Short backward square leg",
  "Short Cover",
  "Short Extra Cover",
  "Short Leg",
  "Short Mid Wicket",
  "Short Third",
  "Silly Mid On",
  "Silly Point",
  "Slip",
  "2nd Slip",
  "3rd Slip",
  "4th Slip",
  "Sweeper Cover",
  "Third Man",
  "Very Fine Leg",
  "Very Fine Third",
  "Wide Long On",
  "Wicket Keeper",
  "Straight",
];

const FIELDING_ACTIONS = [
  "Fielded",
  "Runs Saved",
  "Runs Misfielded",
  "Overthrow",
  "Caught",
  "Catch Assist",
  "Dropped",
  "Run Out- Direct Hit, Out",
  "Run Out- Direct Hit, Not-Out",
  "Run Out- Throw, Out",
  "Run Out- Throw, Not-Out",
  "Run Out- Assist",
  "Run Out- Missed Assist",
  "Run Out- Missed Stumps",
  "Stumped",
  "Stumping Missed",
];

const FIELDING_DIFFICULTIES = ["Easy", "Medium", "Hard"];

export default function SpatialPicker({
  ball,
  setBall,
  players,
  currentBowlerId,
  wicketKeeperId,
  batterHand = "RIGHT",
  structuredRegion,
  onStructuredRegionChange,
}) {
  const [fieldingModalOpen, setFieldingModalOpen] = useState(false);

  // -------------------------
  // FIELDERS HELPERS
  // -------------------------
  const addFielder = () => {
    setBall((prev) => ({
      ...prev,
      fielding: {
        ...prev.fielding,
        fielders: [
          ...(prev.fielding?.fielders || []),
          {
            player: null,
            action: "",
            fielding_position: "",
            runs_saved: null,
            runs_misfielded: null,
            overthrow_runs: null,
            difficulty: null,
          },
        ],
      },
    }));
  };

  const updateFielder = (index, key, value) => {
    setBall((prev) => {
      const fielders = [...(prev.fielding?.fielders || [])];
      let f = { ...fielders[index], [key]: value };

      // 🔥 CASE 1: PLAYER SELECTED
      if (key === "player") {
        if (value) {
          // ✅ Always default action
          f.action = "Fielded";

          // ✅ Auto position
          if (value === currentBowlerId) {
            f.fielding_position = "Bowler";
          } else if (value === wicketKeeperId) {
            f.fielding_position = "Wicket Keeper";
          }
        } else {
          // reset everything
          f = {
            player: null,
            action: "",
            fielding_position: "",
            runs_saved: null,
            runs_misfielded: null,
            overthrow_runs: null,
            difficulty: null,
          };
        }
      }

      // 🔥 CASE 2: ACTION CHANGE
      if (key === "action") {
        f.runs_saved = null;
        f.runs_misfielded = null;
        f.overthrow_runs = null;
        f.difficulty = null;

        if (value === "Runs Saved") f.runs_saved = 0;
        if (value === "Runs Misfielded") f.runs_misfielded = 0;
        if (value === "Overthrow") f.overthrow_runs = 0;
      }

      fielders[index] = f;

      return {
        ...prev,
        fielding: {
          ...prev.fielding,
          fielders,
        },
      };
    });
  };

  const removeFielder = (index) => {
    setBall((prev) => {
      const fielders = [...(prev.fielding?.fielders || [])];
      fielders.splice(index, 1);

      return {
        ...prev,
        fielding: { ...prev.fielding, fielders },
      };
    });
  };

  // -------------------------
  // AUTO FIELDING LOGIC
  // -------------------------
 

  // -------------------------
  // FIELD ENGINE
  // -------------------------
  const selectedRegionId = structuredRegion?.regionId ?? null;

  const handleStructuredSelect = (region) => {
    onStructuredRegionChange?.(region);

    if (region?.position) {
      setBall((prev) => ({
        ...prev,
        spatial: {
          ...prev.spatial,
          structured_region_id: region.regionId ?? null,
          structured_slice_index: region.sliceIndex ?? null,
          structured_band_index: region.bandIndex ?? null,
          structured_position: region.position ?? "",
        },
        fielding: {
          ...prev.fielding,
          fielders: [
            {
              ...(prev.fielding?.fielders?.[0] || {}),
              fielding_position: region.position,
            },
          ],
        },
      }));
    }
  };

  // -------------------------
  // UI
  // -------------------------
  return (
    <div className="mt-4">
      <div className="flex">
        {/* FIELD ENGINE */}
        <div className="w-2/3">
          <div className="w-full h-64 bg-bg-main/60 rounded-xl border border-bg-secondary p-2">
            <CricketFieldEngine
              batterHand={batterHand}
              selectedRegionId={selectedRegionId}
              onRegionSelect={handleStructuredSelect}
            />
          </div>
        </div>

        {/* FIELDING PANEL */}
        <div className="w-1/3 flex flex-col gap-2">
          <div className="flex gap-2">
            <button
              onClick={() => {
                if (!wicketKeeperId) return;

                updateFielder(0, "player", wicketKeeperId);
              }}
              className="text-xs px-2 py-1 bg-bg-secondary rounded"
            >
              WK
            </button>

            <button
              onClick={() => {
                if (!currentBowlerId) return;

                updateFielder(0, "player", currentBowlerId);
              }}
              className="text-xs px-2 py-1 bg-bg-secondary rounded"
            >
              Bowl
            </button>
          </div>

          {(() => {
            const f = ball.fielding?.fielders?.[0] || {};

            return (
              <div className="border p-2 rounded">
                {/* PLAYER */}
                <select
                  value={f.player ?? ""}
                  onChange={(e) =>
                    updateFielder(0, "player", e.target.value || null)
                  }
                  className="w-full mb-2"
                >
                  <option
                    value=""
                    className="bg-bg-secondary text-text-primary px-2 py-1"
                  >
                    None
                  </option>
                  {(players?.bowlers ?? []).map((p) => (
                    <option
                      key={p.id}
                      value={p.id}
                      className="bg-bg-secondary text-text-primary px-2 py-1"
                    >
                      { p?.nick_name || p?.name || [p?.first_name, p?.last_name].filter(Boolean).join(" ") || "Unknown"}
                    </option>
                  ))}
                </select>

                {/* POSITION */}
                <select
                  value={f.fielding_position ?? ""}
                  onChange={(e) =>
                    updateFielder(0, "fielding_position", e.target.value)
                  }
                  className="w-full mb-2"
                >
                  <option
                    value=""
                    className="bg-bg-secondary text-text-primary px-2 py-1"
                  >
                    Position
                  </option>
                  {FIELDING_POSITIONS.map((pos) => (
                    <option
                      key={pos}
                      className="bg-bg-secondary text-text-primary px-2 py-1"
                    >
                      {pos}
                    </option>
                  ))}
                </select>

                {/* ACTION */}
                <select
                  value={f.action ?? ""}
                  onChange={(e) => updateFielder(0, "action", e.target.value)}
                  className="w-full mb-2"
                >
                  <option
                    value=""
                    className="bg-bg-secondary text-text-primary px-2 py-1"
                  >
                    Action
                  </option>
                  {FIELDING_ACTIONS.map((a) => (
                    <option
                      key={a}
                      className="bg-bg-secondary text-text-primary px-2 py-1"
                    >
                      {a}
                    </option>
                  ))}
                </select>

                {/* 🔥 DYNAMIC INPUTS */}
                {f.action === "Runs Saved" && (
                  <input
                    type="number"
                    value={f.runs_saved ?? 0}
                    onChange={(e) =>
                      updateFielder(0, "runs_saved", Number(e.target.value))
                    }
                    className="w-full mb-2"
                    placeholder="Runs Saved"
                  />
                )}

                {f.action === "Runs Misfielded" && (
                  <input
                    type="number"
                    value={f.runs_misfielded ?? 0}
                    onChange={(e) =>
                      updateFielder(
                        0,
                        "runs_misfielded",
                        Number(e.target.value),
                      )
                    }
                    className="w-full mb-2"
                    placeholder="Runs Misfielded"
                  />
                )}

                {f.action === "Overthrow" && (
                  <input
                    type="number"
                    value={f.overthrow_runs ?? 0}
                    onChange={(e) =>
                      updateFielder(0, "overthrow_runs", Number(e.target.value))
                    }
                    className="w-full mb-2"
                    placeholder="Overthrow Runs"
                  />
                )}

                {(f.action === "Caught" || f.action === "Dropped") && (
                  <select
                    value={f.difficulty ?? ""}
                    onChange={(e) =>
                      updateFielder(0, "difficulty", e.target.value || null)
                    }
                    className="w-full mb-2"
                  >
                    <option value="">Difficulty</option>
                    {FIELDING_DIFFICULTIES.map((difficulty) => (
                      <option key={difficulty} value={difficulty}>
                        {difficulty}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            );
          })()}

          {/* OPEN MODAL */}
          <button
            onClick={() => setFieldingModalOpen(true)}
            className="text-xs px-3 py-1 rounded bg-bg-secondary"
          >
            More Fielders
          </button>
        </div>
      </div>

      {/* MODAL */}
      {fieldingModalOpen && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
          <div className="bg-bg-primary p-4 rounded-xl w-[420px] max-h-[80vh] overflow-y-auto">
            <div className="flex justify-between mb-3">
              <h3>Fielders</h3>
              <button onClick={() => setFieldingModalOpen(false)}>✕</button>
            </div>

            {(ball.fielding?.fielders || []).map((f, idx) => (
              <div key={idx} className="border p-2 rounded mb-3">
                <select
                  value={f.player ?? ""}
                  onChange={(e) =>
                    updateFielder(idx, "player", e.target.value || null)
                  }
                  className="w-full mb-2"
                >
                  <option value="">Player</option>
                  {(players?.bowlers ?? []).map((p) => (
                    <option key={p.id} value={p.id} className="bg-black">
                      { p?.nick_name || p?.name || [p?.first_name, p?.last_name].filter(Boolean).join(" ") || "Unknown"}
                    </option>
                  ))}
                </select>

                <select
                  value={f.fielding_position ?? ""}
                  onChange={(e) =>
                    updateFielder(idx, "fielding_position", e.target.value)
                  }
                  className="w-full mb-2"
                >
                  <option value="">Position</option>
                  {FIELDING_POSITIONS.map((pos) => (
                    <option key={pos} className="bg-black">
                      {pos}
                    </option>
                  ))}
                </select>

                <select
                  value={f.action ?? ""}
                  onChange={(e) => updateFielder(idx, "action", e.target.value)}
                  className="w-full mb-2"
                >
                  <option value="">Action</option>
                  {FIELDING_ACTIONS.map((a) => (
                    <option key={a} className="bg-black">
                      {a}
                    </option>
                  ))}
                </select>

                {f.action === "Runs Saved" && (
                  <input
                    type="number"
                    value={f.runs_saved ?? 0}
                    onChange={(e) =>
                      updateFielder(idx, "runs_saved", Number(e.target.value))
                    }
                    className="w-full mb-2"
                  />
                )}

                {f.action === "Runs Misfielded" && (
                  <input
                    type="number"
                    value={f.runs_misfielded ?? 0}
                    onChange={(e) =>
                      updateFielder(
                        idx,
                        "runs_misfielded",
                        Number(e.target.value),
                      )
                    }
                    className="w-full mb-2"
                  />
                )}

                {f.action === "Overthrow" && (
                  <input
                    type="number"
                    value={f.overthrow_runs ?? 0}
                    onChange={(e) =>
                      updateFielder(
                        idx,
                        "overthrow_runs",
                        Number(e.target.value),
                      )
                    }
                    className="w-full mb-2"
                  />
                )}

                {(f.action === "Caught" || f.action === "Dropped") && (
                  <select
                    value={f.difficulty ?? ""}
                    onChange={(e) =>
                      updateFielder(idx, "difficulty", e.target.value || null)
                    }
                    className="w-full mb-2"
                  >
                    <option value="">Difficulty</option>
                    {FIELDING_DIFFICULTIES.map((difficulty) => (
                      <option key={difficulty} value={difficulty} className="bg-black">
                        {difficulty}
                      </option>
                    ))}
                  </select>
                )}

                <button
                  onClick={() => removeFielder(idx)}
                  className="text-red-400 text-xs"
                >
                  Remove
                </button>
              </div>
            ))}

            <button
              onClick={addFielder}
              className="w-full bg-bg-secondary p-2 rounded"
            >
              + Add Fielder
            </button>

            <button
              onClick={() => setFieldingModalOpen(false)}
              className="w-full mt-3 bg-green-700 p-2 rounded text-white"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
