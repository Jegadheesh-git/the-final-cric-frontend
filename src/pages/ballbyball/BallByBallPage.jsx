/**
 * PAGE: Ball By Ball
 *
 * RESPONSIBILITY:
 * - Layout container for scoring UI
 *
 * MUST NEVER:
 * - Contain cricket logic
 * - Mutate backend state directly
 */

import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useScoringStore } from "../../store/scoring.store";
import { useBallInput } from "../../context/BallInputContext";
import { loadBallSession } from "../../hooks/useBallSession";
import { useObsTimeline } from "../../hooks/useObsTimeline";
import SpatialPicker from "../../components/ballbyball/SpatialPicker";
import ReleaseTrajectoryPicker from "../../components/ballbyball/ReleaseTrajectoryPicker";
import VideoPlayer from "../../components/ballbyball/VideoPlayer";
import ZoneMatrixPicker from "../../components/ballbyball/ZoneMatrixPicker";
import CricketFieldEngine from "../../field-engine/CricketFieldEngine";
import {
  saveBall,
  undoBall,
  endActiveInnings,
  startNextInnings,
  applyDls,
  applyPenalty,
  endMatch,
} from "../../api/ballbyball.api";
import { ClipboardList, RefreshCcw, RotateCcw, Zap } from "lucide-react";

const BREAK_TYPES = [
  "Lunch (Test matches)",
  "Tea (Test matches)",
  "Innings Break",
  "Drinks Break",
  "Strategic Timeout (T20)",
  "Rain / Weather Delay",
  "Bad Light Delay",
  "Player Injury / Medical Timeout",
  "DRS / Umpires Review Pause",
  "Equipment Change (Bat/Ball)",
  "Sight Screen / Crowd Delay",
  "Super Over Interval (if tied)",
];


const ACTIVITIES_CONFIG = {
  "Delivery Type": {
    fieldName: "delivery_type",
    options: {
      "Pace Bowler": [
        "No Movement",
        "In Swinger",
        "Out Swinger",
        "Seam In",
        "Seam Away",
        "Reverse Inswinger",
        "Reverse Outswinger",
        "Angled In",
        "Angled Away",
        "Slower Ball",
        "Knuckle Ball",
        "Off Cutter",
        "Leg Cutter",
        "Back of Hand",
      ],
      Spinner: [
        "No Turn",
        "Off Break",
        "Left arm Orthodox",
        "Arm Ball",
        "Carrom Ball",
        "Doosra",
        "Slider",
        "Leg Spinner",
        "Googly",
        "Drifter",
        "Top Spinner",
        "Flipper",
        "Quicker Ball",
      ],
    },
  },
  "Shot Connection": {
    fieldName: "shot_connection",
    options: {
      Contact: [
        "Normal",
        "Well Timed",
        "Middled",
        "Mis-timed",
        "Play and Miss",
        "Play and Miss (Legside)",
        "Shoulder Arms",
        "Left",
        "Bat-pad",
        "Padded",
        "Gloved",
        "Hit Pad",
        "Hit Body",
        "Hit Helmet",
        "Outside Edge",
        "Inside Edge",
        "Top Edge",
        "Bottom Edge",
        "Leading Edge",
        "Thick Edge",
        "Spliced",
      ],
    },
  },
  "Foot Movement": {
    fieldName: "foot_movement",
    items: [
      "No Movement",
      "Front Foot",
      "Back Foot",
      "Down the Track",
      "Backs Away",
      "Ducked",
      "Swayed Away",
      "Deep in Crease",
      "Moves Infront",
      "Moves Offside",
      "Moves Legside",
    ],
  },
  "Air Movement": {
    fieldName: "air_movement",
    items: ["Ground", "Flat", "Loopy", "High"],
  },
  Control: {
    fieldName: "control",
    items: ["Air Controlled", "Un Contolled"],
  },
  Stroke: {
    fieldName: "stroke",
    options: {
      Defence: [
        "No shot",
        "Leave",
        "Forward Defence",
        "Backward Defence",
        "Padded",
        "Fended",
      ],
      Offence: [
        "Straight Drive",
        "Off Drive",
        "On Drive",
        "Cover Drive",
        "Square Drive",
        "Flick",
        "Slog",
        "Sweep",
        "Reverse Sweep",
        "Slog Sweep",
        "Paddle Sweep",
        "Scoop",
        "Reverse Scoop",
        "Paddle Scoop",
        "Switch Hit",
        "Cut",
        "Late Cut",
        "Upper Cut",
        "Square Cut",
        "Pull",
        "Hook",
        "Worked",
        "Pushed",
        "Steer",
        "Dropped",
        "Glance",
        "Guided"
      ],
    },
  },
};

const ACTIVITY_COLUMNS = [
  ["Delivery Type"],
  ["Stroke"],
  ["Foot Movement", "Air Movement", "Control"],
  ["Shot Connection"],
];

export default function BallByBallPage() {
  console.log("BallByBallPage rendered");

  const { id } = useParams();
  const navigate = useNavigate();
  const {
    aggregate,
    players,
    battingStats,
    bowlingStats,
    actions,
    events,
    matchEnded,
    matchTitle,
    battingTeamName,
    bowlingTeamName,
    battingTeamId,
    bowlingTeamId,
    inningsId,
    currentInningsNumber,
    umpires,
  } = useScoringStore();
  const { ball, setBall } = useBallInput();
  const timeline = useObsTimeline();
  const [selectionModal, setSelectionModal] = useState({
    open: false,
    type: null,
    forced: false,
  });
  const [scorecardOpen, setScorecardOpen] = useState(false);
  const [wicketModalOpen, setWicketModalOpen] = useState(false);
  const [moreOptionsOpen, setMoreOptionsOpen] = useState(false);
  const [dlsRuns, setDlsRuns] = useState("");
  const [dlsOvers, setDlsOvers] = useState("");
  const [penaltyRuns, setPenaltyRuns] = useState("");
  const [penaltyAwardedTo, setPenaltyAwardedTo] = useState("BATTING");
  const [penaltyReason, setPenaltyReason] = useState("");
  const [penaltyReasonOther, setPenaltyReasonOther] = useState("");
  const [savePending, setSavePending] = useState(false);
  const [saveInFlight, setSaveInFlight] = useState(false);
  const [saveProgress, setSaveProgress] = useState(0);
  const saveTimerRef = useRef(null);
  const saveIntervalRef = useRef(null);
  const [swapAnimKey, setSwapAnimKey] = useState(0);
  const [handOverrides, setHandOverrides] = useState({});
  const [wicketKeeperId, setWicketKeeperId] = useState(null);
  const [wicketKeeperModalOpen, setWicketKeeperModalOpen] = useState(false);
  const [umpireBowlerEndId, setUmpireBowlerEndId] = useState(null);
  const [umpireSquareLegId, setUmpireSquareLegId] = useState(null);
  const [umpireModalOpen, setUmpireModalOpen] = useState(false);
  const [umpirePromptDismissed, setUmpirePromptDismissed] = useState(false);
  const [structuredRegion, setStructuredRegion] = useState(null);
  const [followOnModalOpen, setFollowOnModalOpen] = useState(false);
  const [superOverModalOpen, setSuperOverModalOpen] = useState(false);
  const [activeZoneMatrix, setActiveZoneMatrix] = useState("pitch");
  const bowlerSwapRef = useRef(false);
  const wicketKeeperPositions = ["WK UP", "WK BACK"];
  const bowlerReleaseSides = ["Around", "Over"];
  const ballTypes = ["New", "Repl"]
  console.log("MATCH ID:", id);


  useEffect(() => {
    if (!id) return;
    console.log("useEffect fired, id =", id);
    (async () => {
      const data = await loadBallSession(id); // ✅ CORRECT
      const agg = data?.aggregate;
      const nextState = data?.next_state ?? {};
      const nextStriker = nextState?.striker ?? agg?.current_striker ?? null;
      const nextNonStriker =
        nextState?.non_striker ?? agg?.current_non_striker ?? null;
      const nextBowler = nextState?.bowler ?? agg?.current_bowler ?? null;

      if (nextStriker || nextNonStriker || nextBowler) {
        setBall((prev) => ({
          ...prev,
          striker: nextStriker ?? prev.striker ?? null,
          non_striker: nextNonStriker ?? prev.non_striker ?? null,
          bowler: nextBowler ?? prev.bowler ?? null,
        }));
      }
    })();
  }, [id, setBall]);

  const applyServerState = (data) => {
    console.log("ball server data: ", data)
    useScoringStore.setState((prev) => ({
      aggregate: data.aggregate,
      battingStats: data.batting_stats,
      bowlingStats: data.bowling_stats,
      players: data.players,
      actions: data.actions,
      events: data.events,
      matchEnded: Boolean(data.match_ended),
      matchTitle: data.match_title || prev.matchTitle || "",
      battingTeamName: data.batting_team_name || prev.battingTeamName || "",
      bowlingTeamName: data.bowling_team_name || prev.bowlingTeamName || "",
      battingTeamId: data.batting_team_id ?? prev.battingTeamId ?? null,
      bowlingTeamId: data.bowling_team_id ?? prev.bowlingTeamId ?? null,
      inningsId: data.innings_id ?? prev.inningsId ?? null,
      currentInningsNumber:
        data.current_innings_number ?? prev.currentInningsNumber ?? null,
      umpires: data.umpires || prev.umpires || [],
    }));
    setStructuredRegion(null);
    setActiveZoneMatrix("pitch");

    const nextState = data?.next_state ?? {};
    const nextStriker =
      nextState?.striker ?? data.aggregate?.current_striker ?? null;
    const nextNonStriker =
      nextState?.non_striker ?? data.aggregate?.current_non_striker ?? null;
    const nextBowler = nextState?.bowler ?? data.aggregate?.current_bowler ?? null;

    setBall((prev) => ({
      striker: nextStriker,
      non_striker: nextNonStriker,
      bowler: nextBowler,

      completed_runs: 0,
      is_wide: false,
      is_no_ball: false,
      is_bye: false,
      is_leg_bye: false,
      is_boundary: false,
      is_short_run: false,
      is_quick_running: false,
      is_free_hit: false,
      no_ball_type: "",

      has_wicket: false,
      wicket_type: null,
      dismissed_player_id: null,
      dismissed_by_id: null,
      caught_by_id: null,
      stumped_by_id: null,
      run_out_fielder_1_id: null,
      run_out_fielder_2_id: null,
      decision_given_by_umpire: null,

      analytics_enabled: true,
      analytics: {
        delivery_type: "",
        foot_movement: "",
        air_movement: "",
        control: "",
        shot_connection: "",
      },

      spatial: {
        shot_zone_x: null,
        shot_zone_y: null,
        wagon_wheel_x: null,
        wagon_wheel_y: null,
        pitch_zone: null,
        stump_zone: null,
        height_zone: null,
        batter_stump_zone: null,
        structured_region_id: null,
        structured_slice_index: null,
        structured_band_index: null,
        structured_position: null,
      },

      fielding: {
        fielders: [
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

      drs: {
        is_appealed: false,
        review_team_side: "",
        review_team_id: null,
        on_field_decision: "",
        overruled: false,
        final_decision: "",
        decision_given_by_umpire: null,
        third_umpire: null,
      },

      release: {
        bowler_release_x: null,
        bowler_release_y: null,
        bowler_release_position:
          prev?.release?.bowler_release_position || "Over",

        wicket_keeper_position:
          prev?.release?.wicket_keeper_position || "WK UP",

        ball_type: prev?.release?.ball_type || "",
        is_break: false,
        break_type: "",
      },

      trajectory: {
        x: null,
        y: null,
      },

      video: {
        video_source_id: "obs-main",
        video_start_ms: null,
        video_end_ms: null,
        camera_angle: "",
      },
    }));
  };

  const buildBallPayload = () => {
    const payload = { ...ball };
    delete payload.has_wicket;
    delete payload.analytics_enabled;
    if (
      payload.video?.video_start_ms !== null &&
      payload.video?.video_end_ms !== null
    ) {
      // keep video as-is
    } else {
      delete payload.video;
    }
    if (
      payload.spatial?.shot_zone_x === null &&
      payload.spatial?.shot_zone_y === null &&
      payload.spatial?.wagon_wheel_x === null &&
      payload.spatial?.wagon_wheel_y === null &&
      !payload.spatial?.pitch_zone &&
      !payload.spatial?.stump_zone &&
      !payload.spatial?.height_zone &&
      !payload.spatial?.batter_stump_zone &&
      !payload.spatial?.structured_region_id &&
      payload.spatial?.structured_slice_index == null &&
      payload.spatial?.structured_band_index == null &&
      !payload.spatial?.structured_position
    ) {
      delete payload.spatial;
    }
    // ✅ NEW FIELDING LOGIC (multi-fielders)
    if (payload.fielding?.fielders?.length) {
      const validFielders = payload.fielding.fielders
        .filter((f) => f.player) // remove empty rows
        .map((f) => ({
          player: f.player,
          fielding_position: f.fielding_position || "",
          action: f.action || "",
          runs_saved: f.runs_saved ?? null,
          runs_misfielded: f.runs_misfielded ?? null,
          overthrow_runs: f.overthrow_runs ?? null,
          difficulty:
            f.action === "Caught" || f.action === "Dropped"
              ? (f.difficulty ?? null)
              : null,
        }));

      if (validFielders.length > 0) {
        payload.fielding = {
          fielders: validFielders,
        };
      } else {
        delete payload.fielding;
      }
    } else {
      delete payload.fielding;
    }
    if (!payload.drs?.is_appealed) {
      delete payload.drs;
    }
    if (
      payload.release?.bowler_release_x === null &&
      payload.release?.bowler_release_y === null &&
      !payload.release?.bowler_release_position &&
      !payload.release?.wicket_keeper_position &&
      !payload.release?.ball_type &&
      !payload.release?.is_break &&
      !payload.release?.break_type
    ) {
      delete payload.release;
    } else if (payload.release && !payload.release.is_break) {
      payload.release.break_type = "";
    }
    if (payload.trajectory?.x === null && payload.trajectory?.y === null) {
      delete payload.trajectory;
    } else {
      payload.trajectory = [
        {
          sequence_index: 1,
          x: payload.trajectory.x,
          y: payload.trajectory.y,
          time_ms: 0,
        },
      ];
    }

    if (!ball.has_wicket) {
      delete payload.wicket_type;
      delete payload.dismissed_player_id;
      delete payload.dismissed_by_id;
      delete payload.caught_by_id;
      delete payload.stumped_by_id;
      delete payload.run_out_fielder_1_id;
      delete payload.run_out_fielder_2_id;
      delete payload.decision_given_by_umpire;
    }

    if (displayStrikerId) {
      payload.striker_hand = getEffectiveHand(
        displayStrikerId,
        getBatterHand(displayStrikerId),
      );
    }
    if (displayBowlerId) {
      payload.bowler_hand = getEffectiveHand(
        displayBowlerId,
        getBowlerHand(displayBowlerId),
      );
    }
    payload.umpire_bowler_end = umpireBowlerEndId || null;
    payload.umpire_square_leg = umpireSquareLegId || null;

    return payload;
  };;

  const handleSaveBall = async () => {
    const res = await saveBall(id, buildBallPayload());
    console.log("ball res: ", res);
    applyServerState(res.data);
  };

  const clearSaveTimers = () => {
    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }
    if (saveIntervalRef.current) {
      clearInterval(saveIntervalRef.current);
      saveIntervalRef.current = null;
    }
  };

  const startDelayedSave = () => {
    if (savePending || saveInFlight) return;
    setSavePending(true);
    setSaveProgress(0);
    const startTs = Date.now();
    saveIntervalRef.current = setInterval(() => {
      const elapsed = Date.now() - startTs;
      const pct = Math.min(100, Math.floor((elapsed / 2000) * 100));
      setSaveProgress(pct);
    }, 50);
    saveTimerRef.current = setTimeout(async () => {
      clearSaveTimers();
      setSavePending(false);
      setSaveInFlight(true);
      try {
        await handleSaveBall();
      } finally {
        setSaveInFlight(false);
        setSaveProgress(0);
      }
    }, 2000);
  };

  const cancelDelayedSave = () => {
    clearSaveTimers();
    setSavePending(false);
    setSaveProgress(0);
  };

  const handleUndoBall = async () => {
    const res = await undoBall(id);
    applyServerState(res.data);
  };

  const handleStartNextInnings = async () => {
    try {
      const res = await startNextInnings(id);
      applyServerState(res.data);
    } catch (err) {
      const detail =
        err?.response?.data?.detail || "Unable to start next innings";
      alert(detail);
    }
  };

  const handleStartNextInningsWithFollowOn = async (enforce) => {
    const res = await startNextInnings(id, { enforce_follow_on: enforce });
    applyServerState(res.data);
  };

  const handleStartSuperOver = async () => {
    const res = await startNextInnings(id, { is_super_over: true });
    applyServerState(res.data);
  };

  const handleGoToMatches = () => {
    navigate("/cricket/matches");
  };

  const handleEndCurrentInnings = async () => {
    await endActiveInnings(id);
    const res = await startNextInnings(id);
    applyServerState(res.data);
    setMoreOptionsOpen(false);
  };

  const handleEndCurrentMatch = async () => {
    await endMatch(id);
    const data = await loadBallSession(id);
    if (data) applyServerState(data);
    setMoreOptionsOpen(false);
  };

  const handleApplyDls = async () => {
    if (!inningsId) return;
    const runs = Number(dlsRuns);
    const overs = Number(dlsOvers);
    if (Number.isNaN(runs) || Number.isNaN(overs)) return;
    await applyDls(id, inningsId, runs, overs);
    const data = await loadBallSession(id);
    if (data) applyServerState(data);
    setMoreOptionsOpen(false);
  };

  const handleApplyPenalty = async () => {
    if (!inningsId) return;
    const runs = Number(penaltyRuns);
    if (Number.isNaN(runs) || runs <= 0) return;
    if (!penaltyReason) return;

    await applyPenalty(
      id,
      inningsId,
      runs,
      penaltyAwardedTo,
      penaltyReason,
      penaltyReason === "OTHER" ? penaltyReasonOther : ""
    );
    const data = await loadBallSession(id);
    if (data) applyServerState(data);
    setPenaltyRuns("");
    setPenaltyReason("");
    setPenaltyReasonOther("");
    setPenaltyAwardedTo("BATTING");
    setMoreOptionsOpen(false);
  };
  useEffect(() => {
    if (!currentInningsNumber) return;
    setHandOverrides({});
  }, [currentInningsNumber]);

  useEffect(() => {
    const needsNewBowler =
      actions?.new_bowler_select || actions?.bowler_select;
    if (needsNewBowler && !bowlerSwapRef.current) {
      bowlerSwapRef.current = true;
      if (umpireBowlerEndId && umpireSquareLegId) {
        setUmpireBowlerEndId(umpireSquareLegId);
        setUmpireSquareLegId(umpireBowlerEndId);
      }
    }
    if (!needsNewBowler) {
      bowlerSwapRef.current = false;
    }
  }, [actions, umpireBowlerEndId, umpireSquareLegId]);

  const bowlerIdForFielding =
    ball?.bowler ?? aggregate?.current_bowler ?? null;

  useEffect(() => {
    if (!currentInningsNumber) return;
    setWicketKeeperId(null);
  }, [currentInningsNumber]);

  useEffect(() => {
    if (!umpires || umpires.length === 0) return;
    if (umpireBowlerEndId || umpireSquareLegId) return;
    if (umpireModalOpen) return;
    if (umpirePromptDismissed) return;
    setUmpireModalOpen(true);
  }, [
    umpires,
    umpireBowlerEndId,
    umpireSquareLegId,
    umpireModalOpen,
    umpirePromptDismissed,
  ]);

  useEffect(() => {
    if (actions?.ask_follow_on && !followOnModalOpen) {
      setFollowOnModalOpen(true);
    }
  }, [actions?.ask_follow_on, followOnModalOpen]);

  useEffect(() => {
    if (actions?.confirm_super_over && !superOverModalOpen) {
      setSuperOverModalOpen(true);
    }
  }, [actions?.confirm_super_over, superOverModalOpen]);

  useEffect(() => {
    if (!ball?.has_wicket) return;

    const wicketType = ball.wicket_type;
    const nextFielding = { ...(ball.fielding || {}) };

    if (wicketType === "CAUGHT") {
      nextFielding.action = "Catch";
      nextFielding.fielder1 = ball.caught_by_id || null;
    } else if (wicketType === "STUMPED") {
      nextFielding.action = "Stumping";
      nextFielding.fielder1 = ball.stumped_by_id || null;
    } else if (wicketType === "RUN_OUT") {
      nextFielding.action = "Run Out";
      nextFielding.fielder1 = ball.run_out_fielder_1_id || null;
      nextFielding.fielder2 = ball.run_out_fielder_2_id || null;
    } else if (wicketType === "HIT_WICKET") {
      nextFielding.action = "Hit Wicket";
    } else if (wicketType === "BOWLED") {
      nextFielding.action = "Bowled";
      nextFielding.fielder1 = bowlerIdForFielding || null;
    } else if (wicketType === "LBW") {
      nextFielding.action = "LBW";
    } else if (wicketType === "RETIRED_HURT") {
      nextFielding.action = "Retired Hurt";
    } else if (wicketType === "OBSTRUCTING_FIELD") {
      nextFielding.action = "Obstructing Field";
    } else if (wicketType === "HANDLED_BALL") {
      nextFielding.action = "Handled Ball";
    } else if (wicketType === "TIMED_OUT") {
      nextFielding.action = "Timed Out";
    }

    setBall((prev) => ({
      ...prev,
      fielding: {
        ...prev.fielding,
        ...nextFielding,
      },
    }));
  }, [
    ball?.has_wicket,
    ball?.wicket_type,
    ball?.caught_by_id,
    ball?.stumped_by_id,
    ball?.run_out_fielder_1_id,
    ball?.run_out_fielder_2_id,
    bowlerIdForFielding,
    setBall,
  ]);

  useEffect(() => {
    if (!ball?.has_wicket) return;
    if (ball.dismissed_player_id) return;
    const strikerId = ball?.striker ?? aggregate?.current_striker ?? null;
    if (!strikerId) return;
    setBall((prev) => ({
      ...prev,
      dismissed_player_id: strikerId,
    }));
  }, [ball?.has_wicket, ball.dismissed_player_id, ball?.striker, aggregate?.current_striker, setBall]);

  useEffect(() => {
    if (!wicketKeeperId) return;
    if (ball?.wicket_type !== "STUMPED") return;
    if (ball?.stumped_by_id) return;
    setBall((prev) => ({
      ...prev,
      stumped_by_id: wicketKeeperId,
    }));
  }, [wicketKeeperId, ball?.wicket_type, ball?.stumped_by_id, setBall]);

  const computeFinalDrsDecision = (onField, overruled) => {
    if (!onField) return "";
    if (onField === "WICKET") return overruled ? "NOT_OUT" : "WICKET";
    if (onField === "NOT_OUT") return overruled ? "WICKET" : "NOT_OUT";
    if (onField === "WIDE") return overruled ? "LEGAL" : "WIDE";
    if (onField === "NO_BALL") return overruled ? "LEGAL" : "NO_BALL";
    if (onField === "LEGAL") return "LEGAL";
    return "";
  };

  useEffect(() => {
    if (!ball?.drs?.is_appealed) return;
    const finalDecision = computeFinalDrsDecision(
      ball.drs?.on_field_decision,
      Boolean(ball.drs?.overruled)
    );

    setBall((prev) => ({
      ...prev,
      drs: {
        ...prev.drs,
        final_decision: finalDecision,
      },
    }));
  }, [ball?.drs?.is_appealed, ball?.drs?.on_field_decision, ball?.drs?.overruled, setBall]);

  useEffect(() => {
    if (!ball?.drs?.is_appealed) return;
    const finalDecision = ball.drs?.final_decision;
    if (!finalDecision) return;

    if (finalDecision !== "WICKET") {
      setBall((prev) => ({
        ...prev,
        has_wicket: false,
        wicket_type: null,
        dismissed_player_id: null,
        dismissed_by_id: null,
        caught_by_id: null,
        stumped_by_id: null,
        run_out_fielder_1_id: null,
        run_out_fielder_2_id: null,
      }));
    }

    if (finalDecision === "WIDE") {
      setBall((prev) => ({
        ...prev,
        is_wide: true,
        is_no_ball: false,
        is_bye: false,
        is_leg_bye: false,
        no_ball_type: "",
      }));
    } else if (finalDecision === "NO_BALL") {
      setBall((prev) => ({
        ...prev,
        is_no_ball: true,
        is_wide: false,
      }));
    } else if (finalDecision === "LEGAL" || finalDecision === "NOT_OUT") {
      setBall((prev) => ({
        ...prev,
        is_no_ball: false,
        is_wide: false,
        no_ball_type: "",
      }));
    }
  }, [ball?.drs?.is_appealed, ball?.drs?.final_decision, setBall]);



  const completedOvers = aggregate?.completed_overs ?? 0;
  const legalBalls = aggregate?.legal_balls ?? 0;
  const ballsThisOver = legalBalls % 6;
  const oversDisplay = `${completedOvers}.${ballsThisOver}`;
  const currentStrikerId = aggregate?.current_striker ?? null;
  const currentNonStrikerId = aggregate?.current_non_striker ?? null;
  const currentBowlerId = aggregate?.current_bowler ?? null;

  const displayStrikerId = ball?.striker ?? currentStrikerId;
  const displayNonStrikerId = ball?.non_striker ?? currentNonStrikerId;
  const displayBowlerId = ball?.bowler ?? currentBowlerId;

  const currentStrikerSet = Boolean(displayStrikerId);
  const currentNonStrikerSet = Boolean(displayNonStrikerId);
  const currentBowlerSet = Boolean(displayBowlerId);

  const getDisplayName = (p) =>
    p?.nick_name ||
    p?.name ||
    [p?.first_name, p?.last_name].filter(Boolean).join(" ") ||
    "Unknown";
  
  const getBatterName = (playerId) =>
    getDisplayName(players?.batters?.find((p) => p.id === playerId));

  const getBowlerName = (playerId) =>
    getDisplayName(players?.bowlers?.find((p) => p.id === playerId));

  const getAnyPlayerName = (playerId) =>
    getDisplayName(
      players?.batters?.find((p) => p.id === playerId) ||
        players?.bowlers?.find((p) => p.id === playerId),
    );

  const getUmpireName = (umpireId) =>
    getDisplayName(umpires?.find((u) => u.id === umpireId));
  
  const getBatterHand = (playerId) =>
    players?.batters?.find((p) => p.id === playerId)?.batting_hand ?? null;
  const getBowlerHand = (playerId) =>
    players?.bowlers?.find((p) => p.id === playerId)?.bowling_hand ?? null;
  const normalizeHand = (hand) => (hand === "LEFT" ? "LEFT" : "RIGHT");
  const getEffectiveHand = (playerId, defaultHand) =>
    normalizeHand(handOverrides[playerId] ?? defaultHand ?? "RIGHT");
  const toggleHand = (playerId, defaultHand) => {
    if (!playerId) return;
    setHandOverrides((prev) => {
      const current = getEffectiveHand(playerId, defaultHand);
      const next = current === "LEFT" ? "RIGHT" : "LEFT";
      return { ...prev, [playerId]: next };
    });
  };

  const getBattingStat = (playerId) =>
    battingStats?.find((s) => s.player_id === playerId) ?? {
      runs: 0,
      balls: 0,
      fours: 0,
      sixes: 0,
    };

  const getBowlingStat = (playerId) =>
    bowlingStats?.find((s) => s.player_id === playerId) ?? {
      balls: 0,
      runs_conceded: 0,
      wickets: 0,
      wides: 0,
      no_balls: 0,
    };

  const strikerStat = displayStrikerId
    ? getBattingStat(displayStrikerId)
    : getBattingStat(null);
  const nonStrikerStat = displayNonStrikerId
    ? getBattingStat(displayNonStrikerId)
    : getBattingStat(null);
  const bowlerStat = displayBowlerId
    ? getBowlingStat(displayBowlerId)
    : getBowlingStat(null);

  const modalPlayers = useMemo(() => {
    if (selectionModal.type === "bowler") return players?.bowlers ?? [];
    return players?.batters ?? [];
  }, [selectionModal.type, players]);

  const wicketTypes = [
    "BOWLED",
    "LBW",
    "CAUGHT",
    "RUN_OUT",
    "STUMPED",
    "HIT_WICKET",
    "RETIRED_HURT",
    "OBSTRUCTING_FIELD",
    "HANDLED_BALL",
    "TIMED_OUT",
  ];

  const bowlerWicketTypes = new Set([
    "BOWLED",
    "LBW",
    "CAUGHT",
    "STUMPED",
    "HIT_WICKET",
  ]);

  const isCaught = ball.wicket_type === "CAUGHT";
  const isStumped = ball.wicket_type === "STUMPED";
  const isRunOut = ball.wicket_type === "RUN_OUT";
  const mainGroups = useMemo(() => Object.entries(ACTIVITIES_CONFIG), []);
  const [selectedValues, setSelectedValues] = useState({});

  useEffect(() => {
    const nextSelected = {};
    mainGroups.forEach(([mainGroup, data]) => {
      const val = ball.analytics?.[data.fieldName];
      if (val) nextSelected[mainGroup] = val;
    });
    setSelectedValues(nextSelected);
  }, [ball.analytics, mainGroups]);

  const panelClass =
    "bg-bg-primary rounded-2xl py-2 px-2 border border-bg-secondary shadow-sm";
  const sectionTitle = "text-xs uppercase tracking-wider text-text-secondary ";
  const btnBase =
    "px-3 py-2 rounded-lg font-medium transition-all duration-150 ease-in-out";
  const btnPrimary = `${btnBase} bg-button-primary text-white hover:opacity-90`;
  const btnSecondary = `${btnBase} bg-bg-secondary text-text-primary hover:bg-bg-main`;
  const btnGhost = `${btnBase} bg-transparent text-text-secondary hover:text-text-primary`;
  const btnToggle = `${btnBase} bg-bg-secondary text-text-primary hover:bg-bg-main`;
  const btnToggleActive = `${btnBase} bg-green-700 text-white shadow`;

  const strikerRequired =
    actions?.striker_select || actions?.new_striker_required;
  const nonStrikerRequired =
    actions?.non_striker_select || actions?.new_non_striker_required;
  const bowlerRequired =
    actions?.bowler_select || actions?.new_bowler_select;
  const wicketRequiredMissing =
    ball.has_wicket &&
    (!ball.wicket_type ||
      !ball.dismissed_player_id ||
      (bowlerWicketTypes.has(ball.wicket_type) && !ball.dismissed_by_id) ||
      (isCaught && !ball.caught_by_id) ||
      (isStumped && !ball.stumped_by_id) ||
      (isRunOut && !ball.run_out_fielder_1_id));
  const missingRequired =
    (strikerRequired && !displayStrikerId) ||
    (nonStrikerRequired && !displayNonStrikerId) ||
    (bowlerRequired && !displayBowlerId) ||
    !displayStrikerId ||
    !displayNonStrikerId ||
    !displayBowlerId ||
    wicketRequiredMissing;

  const handleActivitySelect = (mainGroup, item) => {
    const fieldName = ACTIVITIES_CONFIG[mainGroup].fieldName;
    setBall((prev) => ({
      ...prev,
      analytics: {
        ...prev.analytics,
        [fieldName]: item,
        ...(fieldName === "air_movement" &&
        !["Flat", "Loopy", "High"].includes(item)
          ? { control: "" }
          : {}),
      },
    }));

    const nextSelectedValues = {
      ...selectedValues,
      [mainGroup]: item,
    };

    if (fieldName === "air_movement" && !["Flat", "Loopy", "High"].includes(item)) {
      nextSelectedValues.Control = "";
    }

    setSelectedValues(nextSelectedValues);
  };
  const wicketSummary = ball.has_wicket
    ? (() => {
        const dismissedPlayer = getAnyPlayerName(ball.dismissed_player_id);
        const bowler = ball.dismissed_by_id
          ? ` b ${getAnyPlayerName(ball.dismissed_by_id)}`
          : "";

        // Handle the "c Fielder" or "st Fielder" part
        let action = "";
        if (isCaught && ball.caught_by_id) {
          action = ` c ${getAnyPlayerName(ball.caught_by_id)}`;
        } else if (isStumped && ball.stumped_by_id) {
          action = ` st ${getAnyPlayerName(ball.stumped_by_id)}`;
        } else if (isRunOut && ball.run_out_fielder_1_id) {
          const fielder1 = getAnyPlayerName(ball.run_out_fielder_1_id);
          const fielder2 = ball.run_out_fielder_2_id
            ? `, ${getAnyPlayerName(ball.run_out_fielder_2_id)}`
            : "";
          action = ` run out (${fielder1}${fielder2})`;
        }

        // If it's a direct bowled/LBW (no fielder involved), action will be empty
        // Example Output: "Virat Kohli c Dhoni b Ashwin" or "Virat Kohli lbw b Ashwin"
        if (ball.wicket_type === "BOWLED" || ball.wicket_type === "LBW") {
          return `${dismissedPlayer} ${ball.wicket_type.toLowerCase()}${bowler}`;
        }

        // Fallback for general wickets: "Dismissed Player c Fielder b Bowler"
        return `${dismissedPlayer}${action}${bowler}`;
      })()
    : "";

  const isMatchEnded =
    Boolean(actions?.end_match) ||
    Boolean(events?.match_end) ||
    Boolean(matchEnded);
  const isInningsEnded =
    Boolean(actions?.end_innings) || Boolean(events?.innings_end);
  const saveDisabled =
    missingRequired || isInningsEnded || isMatchEnded || saveInFlight;

  const getSaveDisabledReason = () => {
    if (isMatchEnded) return "Match ended";
    if (isInningsEnded) return "Innings ended";
    if (saveInFlight) return "Saving...";
    if (missingRequired) {
      const parts = [];
      if (!displayStrikerId) parts.push("striker");
      if (!displayNonStrikerId) parts.push("non-striker");
      if (!displayBowlerId) parts.push("bowler");
      if (wicketRequiredMissing) parts.push("wicket details");
      return `Missing: ${parts.join(", ")}`;
    }
    return "";
  };

  useEffect(() => {
    if (!aggregate || selectionModal.open) return;
    if (isMatchEnded || isInningsEnded) return;

    if (
      (actions?.new_bowler_select || actions?.bowler_select) &&
      !displayBowlerId
    ) {
      setSelectionModal({ open: true, type: "bowler", forced: true });
      return;
    }
    if (
      (actions?.new_striker_required || actions?.striker_select) &&
      !displayStrikerId
    ) {
      setSelectionModal({ open: true, type: "striker", forced: true });
      return;
    }
    if (
      (actions?.new_non_striker_required || actions?.non_striker_select) &&
      !displayNonStrikerId
    ) {
      setSelectionModal({ open: true, type: "non_striker", forced: true });
      return;
    }

    if (!currentStrikerSet) {
      setSelectionModal({ open: true, type: "striker", forced: true });
      return;
    }
    if (!currentNonStrikerSet) {
      setSelectionModal({ open: true, type: "non_striker", forced: true });
      return;
    }
    if (!currentBowlerSet) {
      setSelectionModal({ open: true, type: "bowler", forced: true });
    }
  }, [
    aggregate,
    selectionModal.open,
    currentStrikerSet,
    currentNonStrikerSet,
    currentBowlerSet,
    actions,
    displayStrikerId,
    displayNonStrikerId,
    displayBowlerId,
    isMatchEnded,
    isInningsEnded,
  ]);

  useEffect(() => {
    if (selectionModal.open && (isMatchEnded || isInningsEnded)) {
      setSelectionModal({ open: false, type: null, forced: false });
    }
  }, [selectionModal.open, isMatchEnded, isInningsEnded]);

  const openSelectionModal = (type) => {
    setSelectionModal({ open: true, type, forced: false });
  };

  const closeSelectionModal = () => {
    setSelectionModal({ open: false, type: null, forced: false });
  };

  const handleSelectPlayer = (playerId) => {
    if (!selectionModal.type) return;
    if (selectionModal.type === "striker") {
      if (displayNonStrikerId && playerId === displayNonStrikerId) {
        alert("both striker and non striker cant be same");
        return;
      }
      setBall((prev) => ({ ...prev, striker: playerId }));
    }
    if (selectionModal.type === "non_striker") {
      if (displayStrikerId && playerId === displayStrikerId) {
        alert("both striker and non striker cant be same");
        return;
      }
      setBall((prev) => ({ ...prev, non_striker: playerId }));
    }
    if (selectionModal.type === "bowler") {
      setBall((prev) => ({ ...prev, bowler: playerId }));
    }
    closeSelectionModal();
  };


  if (!aggregate) return <div>Loading…</div>;

  return (
    <div className="flex gap-2 p-2  bg-bg-main text-text-primary">
      <div className="w-4/12 flex flex-col gap-2">
        <div className={panelClass}>
          <VideoPlayer />
        </div>

        <div className={panelClass}>
          <div className="flex gap-8 flex-wrap justify-center">
            <button
              onClick={() =>
                setBall((prev) => ({
                  ...prev,
                  video: {
                    ...prev.video,
                    video_start_ms: timeline.videoTimestampMs,
                  },
                }))
              }
              className={btnSecondary}
              disabled={
                timeline.wsStatus !== "connected" ||
                !!ball.video?.video_start_ms
              }
            >
              Start
            </button>
            <button
              onClick={() =>
                setBall((prev) => ({
                  ...prev,
                  video: {
                    ...prev.video,
                    video_end_ms: timeline.videoTimestampMs,
                  },
                }))
              }
              className={btnSecondary}
              disabled={
                timeline.wsStatus !== "connected" || !ball.video?.video_start_ms
              }
            >
              End
            </button>
            <button
              onClick={startDelayedSave}
              disabled={saveDisabled || savePending}
              className={`${btnPrimary} relative overflow-hidden`}
            >
              {savePending
                ? "Saving in 2s"
                : saveInFlight
                  ? "Saving..."
                  : "SAVE BALL"}
              {savePending && (
                <span
                  className="absolute left-0 top-0 h-full bg-white/20"
                  style={{ width: `${saveProgress}%` }}
                />
              )}
            </button>
            {savePending && (
              <button onClick={cancelDelayedSave} className={btnGhost}>
                ✕
              </button>
            )}
            {saveDisabled && !savePending && (
              <span className="text-xs text-text-secondary">
                {getSaveDisabledReason()}
              </span>
            )}

            <button
              onClick={() => setMoreOptionsOpen(true)}
              className={btnGhost}
            >
              MORE
            </button>
          </div>
        </div>
        <div className={panelClass}>
          <div className="grid grid-cols-8 gap-2  px-4">
            <button
              onClick={() =>
                setBall((prev) => ({
                  ...prev,
                  completed_runs: 0,
                  is_boundary: false,
                }))
              }
              className={ball.completed_runs == 0 ? btnToggleActive : btnToggle}
            >
              0
            </button>
            <button
              onClick={() =>
                setBall((prev) => ({
                  ...prev,
                  completed_runs: 1,
                  is_boundary: false,
                }))
              }
              className={ball.completed_runs == 1 ? btnToggleActive : btnToggle}
            >
              1
            </button>
            <button
              onClick={() =>
                setBall((prev) => ({
                  ...prev,
                  completed_runs: 2,
                  is_boundary: false,
                }))
              }
              className={ball.completed_runs == 2 ? btnToggleActive : btnToggle}
            >
              2
            </button>
            <button
              onClick={() =>
                setBall((prev) => ({
                  ...prev,
                  completed_runs: 3,
                  is_boundary: false,
                }))
              }
              className={ball.completed_runs == 3 ? btnToggleActive : btnToggle}
            >
              3
            </button>
            <button
              onClick={() =>
                setBall((prev) => ({
                  ...prev,
                  completed_runs: 4,
                  is_boundary: true,
                }))
              }
              className={ball.completed_runs == 4 ? btnToggleActive : btnToggle}
            >
              4
            </button>
            <button
              onClick={() =>
                setBall((prev) => ({
                  ...prev,
                  completed_runs: 5,
                  is_boundary: false,
                }))
              }
              className={ball.completed_runs == 5 ? btnToggleActive : btnToggle}
            >
              5
            </button>
            <button
              onClick={() =>
                setBall((prev) => ({
                  ...prev,
                  completed_runs: 6,
                  is_boundary: true,
                }))
              }
              className={ball.completed_runs == 6 ? btnToggleActive : btnToggle}
            >
              6
            </button>
            <button
              onClick={() =>
                setBall((prev) => ({
                  ...prev,
                  is_boundary: !prev.is_boundary,
                }))
              }
              className={`${ball.is_boundary ? btnToggleActive : btnToggle}`}
            >
              <Zap className="w-4" />
            </button>
          </div>
        </div>
        <div className={panelClass}>
          <div className="flex flex-wrap gap-x-2 mt-2 justify-center text-sm">
            <button
              onClick={() => setBall({ ...ball, is_wide: !ball.is_wide })}
              className={ball.is_wide ? btnToggleActive : btnToggle}
            >
              Wd
            </button>
            <button
              onClick={() => setBall({ ...ball, is_no_ball: !ball.is_no_ball })}
              className={ball.is_no_ball ? btnToggleActive : btnToggle}
            >
              NB
            </button>

            <button
              onClick={() =>
                setBall({
                  ...ball,
                  is_bye: !ball.is_bye,
                  is_leg_bye: false,
                })
              }
              className={ball.is_bye ? btnToggleActive : btnToggle}
            >
              B
            </button>
            <button
              onClick={() =>
                setBall({
                  ...ball,
                  is_bye: false,
                  is_leg_bye: !ball.is_leg_bye,
                })
              }
              className={ball.is_leg_bye ? btnToggleActive : btnToggle}
            >
              LB
            </button>
            <button
              onClick={() =>
                setBall((prev) => ({
                  ...prev,
                  is_short_run: !prev.is_short_run,
                }))
              }
              className={ball.is_short_run ? btnToggleActive : btnToggle}
            >
              SR
            </button>
            <button
              onClick={() =>
                setBall((prev) => ({
                  ...prev,
                  is_quick_running: !prev.is_quick_running,
                }))
              }
              className={ball.is_quick_running ? btnToggleActive : btnToggle}
            >
              QR
            </button>
            <button
              onClick={() =>
                setBall((prev) => ({
                  ...prev,
                  is_free_hit: !prev.is_free_hit,
                }))
              }
              className={ball.is_free_hit ? btnToggleActive : btnToggle}
            >
              FHit
            </button>

            <button
              onClick={() => {
                setWicketModalOpen(true);
              }}
              className={ball.has_wicket ? btnToggleActive : btnToggle}
            >
              Wk
            </button>
            <button
              onClick={() =>
                setBall((prev) => ({
                  ...prev,
                  drs: {
                    ...prev.drs,
                    is_appealed: !prev.drs?.is_appealed,
                  },
                }))
              }
              className={ball.drs?.is_appealed ? btnToggleActive : btnToggle}
            >
              DRS
            </button>
            {ball.has_wicket && (
              <div className="text-text-secondary mt-1">
                Wicket Summary: {wicketSummary}
              </div>
            )}
            {ball.drs?.is_appealed && (
              <div className="text-text-secondary mt-1">
                DRS: {ball.drs?.on_field_decision || "Select decision"}
              </div>
            )}
          </div>
        </div>
        {ball.drs?.is_appealed && (
          <div className={panelClass}>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-text-secondary">Review By</label>
                <select
                  value={ball.drs?.review_team_side || ""}
                  onChange={(e) => {
                    const side = e.target.value;
                    const teamId =
                      side === "BAT"
                        ? battingTeamId
                        : side === "BOWL"
                          ? bowlingTeamId
                          : null;
                    setBall((prev) => ({
                      ...prev,
                      drs: {
                        ...prev.drs,
                        review_team_side: side,
                        review_team_id: teamId,
                      },
                    }));
                  }}
                  className="bg-bg-secondary text-text-primary px-2 py-1 rounded w-full"
                >
                  <option value="">Select</option>
                  <option value="BAT">Batting</option>
                  <option value="BOWL">Bowling</option>
                </select>
              </div>
              <div>
                <label className="text-xs text-text-secondary">
                  On-field Decision
                </label>
                <select
                  value={ball.drs?.on_field_decision || ""}
                  onChange={(e) =>
                    setBall((prev) => ({
                      ...prev,
                      drs: {
                        ...prev.drs,
                        on_field_decision: e.target.value,
                      },
                    }))
                  }
                  className="bg-bg-secondary text-text-primary px-2 py-1 rounded w-full"
                >
                  <option value="">Select</option>
                  <option value="WICKET">Wicket</option>
                  <option value="NOT_OUT">Not Out</option>
                  <option value="WIDE">Wide</option>
                  <option value="NO_BALL">No Ball</option>
                  <option value="LEGAL">Legal Ball</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 mt-2">
              <div>
                <label className="text-xs text-text-secondary">
                  Decision By
                </label>
                <select
                  value={ball.drs?.decision_given_by_umpire ?? ""}
                  onChange={(e) =>
                    setBall((prev) => ({
                      ...prev,
                      drs: {
                        ...prev.drs,
                        decision_given_by_umpire: e.target.value || null,
                      },
                    }))
                  }
                  className="bg-bg-secondary text-text-primary px-2 py-1 rounded w-full"
                >
                  <option value="">None</option>
                  {(umpires || []).map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name || u.short_name || u.id}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs text-text-secondary">
                  Third Umpire
                </label>
                <select
                  value={ball.drs?.third_umpire ?? ""}
                  onChange={(e) =>
                    setBall((prev) => ({
                      ...prev,
                      drs: {
                        ...prev.drs,
                        third_umpire: e.target.value || null,
                      },
                    }))
                  }
                  className="bg-bg-secondary text-text-primary px-2 py-1 rounded w-full"
                >
                  <option value="">None</option>
                  {(umpires || []).map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name || u.short_name || u.id}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="mt-2 flex items-center gap-3">
              <label className="text-xs text-text-secondary">Overruled</label>
              <button
                onClick={() =>
                  setBall((prev) => ({
                    ...prev,
                    drs: {
                      ...prev.drs,
                      overruled: !prev.drs?.overruled,
                    },
                  }))
                }
                className={ball.drs?.overruled ? btnToggleActive : btnToggle}
              >
                {ball.drs?.overruled ? "Yes" : "No"}
              </button>
              <span className="text-xs text-text-secondary">
                Final: {ball.drs?.final_decision || "—"}
              </span>
            </div>
          </div>
        )}
        {ball.is_no_ball && (
          <div className={panelClass}>
            <label className="mr-2 text-text-secondary">No Ball Type</label>
            <select
              value={ball.no_ball_type}
              onChange={(e) =>
                setBall((prev) => ({ ...prev, no_ball_type: e.target.value }))
              }
              className="bg-bg-secondary text-text-primary px-2 py-1 rounded"
            >
              <option value="" className="bg-black text-white">
                Select type
              </option>
              {["overstep", "height", "free-hit", "dangerous", "other"].map(
                (t) => (
                  <option key={t} value={t} className="bg-black text-white">
                    {t}
                  </option>
                ),
              )}
            </select>
          </div>
        )}

        <div className={`${panelClass} text-xs`}>
          <section className="flex text-xs">
            <div className="w-3/4">
              <div className="relative overflow-x-auto bg-neutral-primary-soft shadow-xs rounded-xl">
                <table className="w-full text-xs text-left rtl:text-right text-body rounded-xl">
                  <thead className="text-xs text-body  rounded-xl bg-special-table-header">
                    <th
                      scope="col"
                      className="flex gap-4 justify-start items-center px-6 py-1 font-medium rounded-xl"
                    >
                      Batter{" "}
                      <button
                        onClick={() => {
                          if (!displayStrikerId || !displayNonStrikerId) return;
                          setBall((prev) => ({
                            ...prev,
                            striker: displayNonStrikerId,
                            non_striker: displayStrikerId,
                          }));
                          setSwapAnimKey((k) => k + 1);
                        }}
                        className={`${btnSecondary} `}
                      >
                        <RefreshCcw className="w-4" />
                      </button>
                    </th>
                    <th scope="col" className="px-1 py-1 font-medium">
                      Runs
                    </th>
                    <th scope="col" className="px-1 py-1 font-medium">
                      Balls
                    </th>
                    <th scope="col" className="px-1 py-1 font-medium">
                      4s
                    </th>
                    <th scope="col" className="px-1 py-1 font-medium">
                      6s
                    </th>
                  </thead>
                  <tbody>
                    <tr
                      className={`bg-neutral-primary-soft border-b border-gray-800 hover:bg-neutral-secondary-medium ${
                        swapAnimKey ? "swap-anim" : ""
                      }`}
                      key={`striker-${swapAnimKey}`}
                    >
                      <th
                        scope="row"
                        className="px-1 py-4 font-medium text-heading whitespace-nowrap"
                      >
                        {" "}
                        <button
                          onClick={() => openSelectionModal("striker")}
                          className="underline flex gap-2 items-center"
                        >
                          {displayStrikerId
                            ? getBatterName(displayStrikerId)
                            : "Not Set"}{" "}
                          {displayStrikerId && (
                            <span
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleHand(
                                  displayStrikerId,
                                  getBatterHand(displayStrikerId),
                                );
                              }}
                              className="text-[10px] px-2 py-0.5 rounded-full bg-bg-secondary text-text-primary"
                            >
                              {getEffectiveHand(
                                displayStrikerId,
                                getBatterHand(displayStrikerId),
                              ) === "LEFT"
                                ? "LH"
                                : "RH"}
                            </span>
                          )}
                          <p className="w-2 h-2 bg-green-500 rounded-full"></p>
                        </button>
                      </th>
                      <td className="px-1 py-4">{strikerStat.runs}</td>
                      <td className="px-1 py-4">{strikerStat.balls}</td>
                      <td className="px-1 py-4">{strikerStat.fours}</td>
                      <td className="px-1 py-4">{strikerStat.sixes}</td>
                    </tr>
                    <tr
                      className={`bg-neutral-primary-soft border-b border-gray-800 hover:bg-neutral-secondary-medium ${
                        swapAnimKey ? "swap-anim" : ""
                      }`}
                      key={`nonstriker-${swapAnimKey}`}
                    >
                      <th
                        scope="row"
                        className="px-1 py-4 font-medium text-heading whitespace-nowrap"
                      >
                        {" "}
                        <button
                          onClick={() => openSelectionModal("non_striker")}
                          className="underline flex gap-2 items-center"
                        >
                          {displayNonStrikerId
                            ? getBatterName(displayNonStrikerId)
                            : "Not Set"}{" "}
                          {displayNonStrikerId && (
                            <span
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleHand(
                                  displayNonStrikerId,
                                  getBatterHand(displayNonStrikerId),
                                );
                              }}
                              className="text-[10px] px-2 py-0.5 rounded-full bg-bg-secondary text-text-primary"
                            >
                              {getEffectiveHand(
                                displayNonStrikerId,
                                getBatterHand(displayNonStrikerId),
                              ) === "LEFT"
                                ? "LH"
                                : "RH"}
                            </span>
                          )}
                        </button>{" "}
                      </th>
                      <td className="px-1 py-4">{nonStrikerStat.runs}</td>
                      <td className="px-1 py-4">{nonStrikerStat.balls}</td>
                      <td className="px-1 py-4">{nonStrikerStat.fours}</td>
                      <td className="px-1 py-4">{nonStrikerStat.sixes}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div className="relative overflow-x-auto bg-neutral-primary-soft shadow-xs rounded-xl">
                <table className="w-full text-xs text-left rtl:text-right text-body rounded-xl">
                  <thead className="text-xs text-body  rounded-xl bg-special-table-header">
                    <th
                      scope="col"
                      className="flex gap-4 justify-start items-center px-6 py-1 font-medium rounded-xl"
                    >
                      Bowler{" "}
                    </th>
                    <th scope="col" className="px-1 py-1 font-medium">
                      Balls
                    </th>
                    <th scope="col" className="px-1 py-1 font-medium">
                      Runs
                    </th>
                    <th scope="col" className="px-1 py-1 font-medium">
                      W
                    </th>
                    <th scope="col" className="px-1 py-1 font-medium">
                      WD
                    </th>
                    <th scope="col" className="px-1 py-1 font-medium">
                      NB
                    </th>
                  </thead>
                  <tbody>
                    <tr className="bg-neutral-primary-soft border-b border-gray-800 hover:bg-neutral-secondary-medium">
                      <th
                        scope="row"
                        className="px-1 py-4 font-medium text-heading whitespace-nowrap"
                      >
                        {" "}
                        <button
                          onClick={() => openSelectionModal("bowler")}
                          className="underline flex gap-2 items-center"
                        >
                          {displayBowlerId
                            ? getBowlerName(displayBowlerId)
                            : "Not Set"}{" "}
                          {displayBowlerId && (
                            <span
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleHand(
                                  displayBowlerId,
                                  getBowlerHand(displayBowlerId),
                                );
                              }}
                              className="text-[10px] px-2 py-0.5 rounded-full bg-bg-secondary text-text-primary"
                            >
                              {getEffectiveHand(
                                displayBowlerId,
                                getBowlerHand(displayBowlerId),
                              ) === "LEFT"
                                ? "LH"
                                : "RH"}
                            </span>
                          )}
                        </button>
                      </th>
                      <td className="px-1 py-4">{bowlerStat.balls} b</td>
                      <td className="px-1 py-4">
                        {bowlerStat.runs_conceded} r
                      </td>
                      <td className="px-1 py-4">{bowlerStat.wickets} w</td>
                      <td className="px-1 py-4">{bowlerStat.wides}</td>
                      <td className="px-1 py-4">{bowlerStat.no_balls}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
            <div className="w-1/4 px-2 flex flex-col gap-2">
              <div className="bg-button-secondary w-full rounded-xl p-4 flex flex-col gap-2 items-center">
                <p className="text-sm">
                  {battingTeamName ? `${battingTeamName} ` : ""}
                </p>
                <p className="text-3xl text-text-yellow font-[Orbitron]">
                  {aggregate.runs}/{aggregate.wickets}
                </p>
                <p>{oversDisplay} (overs)</p>
              </div>
              <button
                onClick={() => setScorecardOpen(true)}
                className={`${btnSecondary} flex gap-2`}
              >
                Scorecard
                <ClipboardList className="w-4" />
              </button>
              <button
                onClick={handleUndoBall}
                className={`${btnSecondary} flex gap-2 justify-center`}
              >
                UNDO
                <RotateCcw className="w-4" />
              </button>
            </div>
          </section>
          {/* 
          <div className={`flex flex-col px-8 mt-4`}>
            <div className={sectionTitle}>
              {matchTitle || "Match"}
              {currentInningsNumber ? ` — Innings ${currentInningsNumber}` : ""}
            </div>

            <div className="mt-2 flex items-center gap-3 text-sm text-text-secondary">
              <span>Video Time:</span>
              <span className="font-mono text-text-primary">
                {timeline.videoTimestamp}
              </span>
              <span className="text-xs">
                {timeline.wsStatus === "connected"
                  ? "OBS connected"
                  : "OBS offline"}
              </span>
            </div>
          </div>
          */}
        </div>
      </div>

      <div className="w-1/3 flex flex-col gap-2">
        <div className="">
          <div className="grid grid-cols-3 gap-6">
            <div className="">
              <div className="flex gap-2 text-center w-full justify-evenly rounded-lg bg-bg-secondary/50">
                {ballTypes.map((opt) => (
                  <button
                    key={opt}
                    onClick={() =>
                      setBall((prev) => ({
                        ...prev,
                        release: {
                          ...prev.release,
                          ball_type: prev.release?.ball_type === opt ? "" : opt,
                        },
                      }))
                    }
                    className={`rounded-lg text-xs px-2 py-1 w-full ${
                      ball.release?.ball_type === opt
                        ? "bg-green-700 text-white"
                        : "bg-bg-primary text-text-secondary"
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
            <div className="">
              <div className="flex gap-2 text-center w-full justify-evenly rounded-lg bg-bg-secondary/50">
                {wicketKeeperPositions.map((opt) => (
                  <button
                    key={opt}
                    onClick={() =>
                      setBall((prev) => ({
                        ...prev,
                        release: {
                          ...prev.release,
                          wicket_keeper_position:
                            prev.release?.wicket_keeper_position === opt
                              ? ""
                              : opt,
                        },
                      }))
                    }
                    className={`rounded-lg text-xs px-2 py-1 w-full ${
                      ball.release?.wicket_keeper_position === opt
                        ? "bg-green-700 text-white"
                        : "bg-bg-primary text-text-secondary"
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <div className="flex gap-2 text-center w-full justify-evenly rounded-lg bg-bg-secondary/50">
                {bowlerReleaseSides.map((opt) => (
                  <button
                    key={opt}
                    onClick={() =>
                      setBall((prev) => ({
                        ...prev,
                        release: {
                          ...prev.release,
                          bowler_release_position:
                            prev.release?.bowler_release_position === opt
                              ? ""
                              : opt,
                        },
                      }))
                    }
                    className={`rounded-lg text-xs px-2 py-1 w-full ${
                      ball.release?.bowler_release_position === opt
                        ? "bg-green-700 text-white"
                        : "bg-bg-primary text-text-secondary"
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
        <ZoneMatrixPicker
          pitchZone={ball?.spatial?.pitch_zone ?? null}
          stumpZone={ball?.spatial?.stump_zone ?? null}
          heightZone={ball?.spatial?.height_zone ?? null}
          batterStumpZone={ball?.spatial?.batter_stump_zone ?? null}
          batterHand={
            displayStrikerId
              ? getEffectiveHand(
                  displayStrikerId,
                  getBatterHand(displayStrikerId),
                )
              : "RIGHT"
          }
          activeMatrix={activeZoneMatrix}
          onActiveMatrixChange={setActiveZoneMatrix}
          onChange={(pitchZone, stumpZone, heightZone, batterStumpZone) =>
            setBall((prev) => ({
              ...prev,
              spatial: {
                ...prev.spatial,
                pitch_zone: pitchZone,
                stump_zone: stumpZone,
                height_zone: heightZone,
                batter_stump_zone: batterStumpZone,
              },
            }))
          }
        />

        <div
          className={`${panelClass} flex flex-col justify-center items-center`}
        >
          <SpatialPicker
            ball={ball}
            setBall={setBall}
            players={players}
            currentBowlerId={displayBowlerId}
            wicketKeeperId={wicketKeeperId}
            onRequestWicketKeeper={() => setWicketKeeperModalOpen(true)}
            batterHand={getEffectiveHand(
              displayStrikerId,
              getBatterHand(displayStrikerId),
            )}
            structuredRegion={structuredRegion}
            onStructuredRegionChange={setStructuredRegion}
          />
          {/*
          <div className="w-full mt-3">
            <div className="text-[11px] text-text-secondary mb-1">
              Structured Field Engine
            </div>
            <div className="w-full h-64 bg-bg-main/60 rounded-xl border border-bg-secondary p-2">
              <CricketFieldEngine
                batterHand={getEffectiveHand(
                  displayStrikerId,
                  getBatterHand(displayStrikerId),
                )}
                selectedRegionId={structuredRegion?.regionId ?? null}
                onRegionSelect={(region) => {
                  setStructuredRegion(region);
                  if (region?.position) {
                    setBall((prev) => ({
                      ...prev,
                      fielding: {
                        ...prev.fielding,
                        fielding_position: region.position,
                      },
                    }));
                  }
                }}
              />
            </div>
          </div>
          */}
          {/*
          <ReleaseTrajectoryPicker ball={ball} setBall={setBall} />
          */}
        </div>

        <div
          className={`bg-bg-primary rounded-2xl py-1 px-2 border border-bg-secondary shadow-sm flex flex-col justify-center items-center`}
        >
          <div className="flex flex-col gap-1">
            <div className="">
              <button
                onClick={() => setWicketKeeperModalOpen(true)}
                className="text-sm text-text-secondary hover:text-text-primary transition-colors"
              >
                Wicket Keeper:{" "}
                {wicketKeeperId ? getAnyPlayerName(wicketKeeperId) : "Not Set"}
              </button>
            </div>
            <div>
              <button
                onClick={() => setUmpireModalOpen(true)}
                className="text-sm text-text-secondary hover:text-text-primary transition-colors"
              >
                Umpire:{" "}
                {umpireBowlerEndId
                  ? getUmpireName(umpireBowlerEndId)
                  : "Not Set"}
                {umpireSquareLegId
                  ? ` / ${getUmpireName(umpireSquareLegId)}`
                  : ""}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="w-3/8 flex flex-col gap-2 text-xs h-dvh overflow-auto">
        <div className={panelClass}>
          <div className="w-full grid grid-cols-4 gap-2 mt-2">
            {ACTIVITY_COLUMNS.map((columnGroups, columnIndex) => (
              <div key={columnIndex} className="w-full flex flex-col gap-2">
                {columnGroups.map((mainGroup) => {
                  const data = ACTIVITIES_CONFIG[mainGroup];
                  if (!data) return null;

                  return (
                    <div key={mainGroup} className="w-full">
                      <p className="px-4 py-2 rounded-xl flex bg-special-table-header">
                        {mainGroup}
                      </p>
                      <ActivityTracker
                        data={data}
                        selected={selectedValues[mainGroup]}
                        disabled={
                          mainGroup === "Control" &&
                          !["Flat", "Loopy", "High"].includes(
                            selectedValues["Air Movement"],
                          )
                        }
                        setSelected={(item) =>
                          handleActivitySelect(mainGroup, item)
                        }
                      />
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
      {isInningsEnded && !isMatchEnded && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-bg-primary rounded-2xl max-w-md w-full border border-bg-secondary shadow-2xl p-6 modal-panel">
            <h3 className="text-xl font-semibold text-text-primary mb-2">
              Innings Ended
            </h3>
            <p className="text-text-secondary mb-4">
              Start the next innings to continue scoring.
            </p>
            <button onClick={handleStartNextInnings} className="w-full">
              START NEXT INNINGS
            </button>
          </div>
        </div>
      )}

      {isMatchEnded && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-bg-primary rounded-2xl max-w-md w-full border border-bg-secondary shadow-2xl p-6 modal-panel">
            <h3 className="text-xl font-semibold text-text-primary mb-2">
              Match Ended
            </h3>
            <p className="text-text-secondary mb-4">This match is complete.</p>
            <button onClick={handleGoToMatches} className="w-full">
              GO TO MATCHES LIST
            </button>
          </div>
        </div>
      )}

      {selectionModal.open && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-bg-primary rounded-2xl max-w-md w-full border border-bg-secondary shadow-2xl modal-panel">
            <div className="p-6 border-b border-bg-secondary flex items-center justify-between">
              <h3 className="text-xl font-semibold text-text-primary">
                {selectionModal.type === "bowler"
                  ? `Select Bowler${bowlingTeamName ? ` (${bowlingTeamName})` : ""}`
                  : selectionModal.type === "non_striker"
                    ? `Select Non-Striker${battingTeamName ? ` (${battingTeamName})` : ""}`
                    : `Select Striker${battingTeamName ? ` (${battingTeamName})` : ""}`}
              </h3>
              {!selectionModal.forced && (
                <button
                  onClick={closeSelectionModal}
                  className="text-text-secondary hover:text-text-primary transition-colors"
                >
                  ✕
                </button>
              )}
            </div>
            <div className="p-6 space-y-3 max-h-96 overflow-y-auto">
              {modalPlayers.length === 0 ? (
                <div className="text-text-secondary">No players available</div>
              ) : (
                modalPlayers.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => handleSelectPlayer(p.id)}
                    className="w-full text-left px-4 py-3 bg-bg-main text-text-primary rounded-lg border border-bg-secondary hover:border-button-primary/30 transition-colors"
                  >
                    {p.nick_name ||
                      [p.first_name, p.last_name]
                        .filter(Boolean)
                        .join(" ")}
                  </button>
                ))
              )}
            </div>
            {!selectionModal.forced && (
              <div className="p-6 pt-0">
                <button
                  onClick={closeSelectionModal}
                  className="w-full py-3 px-6 bg-bg-secondary text-text-secondary font-medium rounded-lg hover:bg-bg-main transition-colors"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {scorecardOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-bg-primary rounded-2xl max-w-3xl w-full border border-bg-secondary shadow-2xl p-6 modal-panel">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold text-text-primary">
                Full Scorecard Summary
              </h3>
              <button
                onClick={() => setScorecardOpen(false)}
                className="text-text-secondary hover:text-text-primary transition-colors"
              >
                ✕
              </button>
            </div>
            <div className="mb-4 text-text-secondary">
              {matchTitle || "Match"}{" "}
              {battingTeamName ? `— ${battingTeamName} batting` : ""}
            </div>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h4 className="text-text-primary mb-2">Batting</h4>
                <div className="space-y-2">
                  {battingStats.map((s) => {
                    const name = getAnyPlayerName(s.player_id);
                    const isCurrent =
                      s.player_id === displayStrikerId ||
                      s.player_id === displayNonStrikerId;
                    return (
                      <div
                        key={s.id}
                        className={`p-2 rounded border ${
                          isCurrent
                            ? "border-green-500 bg-green-500/10"
                            : "border-bg-secondary"
                        }`}
                      >
                        <div className="text-text-primary">
                          {name} {s.is_out ? "(out)" : ""}
                        </div>
                        <div className="text-text-secondary text-sm">
                          {s.runs} ({s.balls}) 4s {s.fours} 6s {s.sixes}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
              <div>
                <h4 className="text-text-primary mb-2">Bowling</h4>
                <div className="space-y-2">
                  {bowlingStats.map((s) => {
                    const name = getAnyPlayerName(s.player_id);
                    const isCurrent = s.player_id === displayBowlerId;
                    return (
                      <div
                        key={s.id}
                        className={`p-2 rounded border ${
                          isCurrent
                            ? "border-green-500 bg-green-500/10"
                            : "border-bg-secondary"
                        }`}
                      >
                        <div className="text-text-primary">{name}</div>
                        <div className="text-text-secondary text-sm">
                          {s.balls}b {s.runs_conceded}r {s.wickets}w (Wd{" "}
                          {s.wides}, Nb {s.no_balls})
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {wicketModalOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-bg-primary rounded-2xl max-w-2xl w-full border border-bg-secondary shadow-2xl p-6 modal-panel">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold text-text-primary">
                Wicket Details
              </h3>
              <div className="flex items-center gap-2">
                <button
                  onClick={() =>
                    setBall((prev) => ({
                      ...prev,
                      has_wicket: false,
                      wicket_type: null,
                      dismissed_player_id: null,
                      dismissed_by_id: null,
                      caught_by_id: null,
                      stumped_by_id: null,
                      run_out_fielder_1_id: null,
                      run_out_fielder_2_id: null,
                      fielding: {
                        fielder1: null,
                        fielder2: null,
                        action: "",
                        fielding_position: "",
                        runs_saved: null,
                        runs_misfielded: null,
                        overthrow_runs: null,
                      },
                    }))
                  }
                  className="text-text-secondary hover:text-text-primary transition-colors"
                >
                  Clear
                </button>
                <button
                  onClick={() => setWicketModalOpen(false)}
                  className="text-text-secondary hover:text-text-primary transition-colors"
                >
                  ✕
                </button>
              </div>
            </div>

            <div className="mb-4 grid grid-cols-3 gap-2">
              {wicketTypes.map((t) => (
                <button
                  key={t}
                  onClick={() => {
                    const nextType = ball.wicket_type === t ? null : t;
                    if (nextType === "STUMPED" && !wicketKeeperId) {
                      setWicketKeeperModalOpen(true);
                    }
                    setBall((prev) => {
                      return {
                        ...prev,
                        has_wicket: Boolean(nextType),
                        wicket_type: nextType,
                        fielding: {
                          ...prev.fielding,
                          action:
                            nextType === "BOWLED"
                              ? "Bowled"
                              : (prev.fielding?.action ?? ""),
                        },
                        dismissed_by_id: bowlerWicketTypes.has(nextType)
                          ? (prev.dismissed_by_id ?? displayBowlerId ?? null)
                          : null,
                        caught_by_id:
                          nextType === "CAUGHT" ? prev.caught_by_id : null,
                        stumped_by_id:
                          nextType === "STUMPED"
                            ? (wicketKeeperId ?? prev.stumped_by_id ?? null)
                            : null,
                        run_out_fielder_1_id:
                          nextType === "RUN_OUT"
                            ? prev.run_out_fielder_1_id
                            : null,
                        run_out_fielder_2_id:
                          nextType === "RUN_OUT"
                            ? prev.run_out_fielder_2_id
                            : null,
                      };
                    });
                  }}
                  className={`px-2 py-2 rounded border ${
                    ball.wicket_type === t
                      ? "border-green-500 bg-green-500/10 text-text-primary"
                      : "border-bg-secondary text-text-secondary"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            <div className="space-y-2">
              <div>
                <label className="mr-2">Dismissed Player</label>
                <select
                  value={ball.dismissed_player_id ?? ""}
                  onChange={(e) => {
                    const nextPlayer = e.target.value || null;
                    if (
                      nextPlayer &&
                      nextPlayer === displayNonStrikerId &&
                      ball.wicket_type !== "RUN_OUT"
                    ) {
                      alert("only RUN_OUT can dismiss the non-striker");
                      return;
                    }
                    setBall((prev) => ({
                      ...prev,
                      dismissed_player_id: nextPlayer,
                    }));
                  }}
                >
                  <option value="" className="bg-black text-white">
                    Select player
                  </option>
                  {players?.batters?.map((p) => (
                    <option
                      key={p.id}
                      value={p.id}
                      className="bg-black text-white"
                    >
                      { p?.nick_name || p?.name || [p?.first_name, p?.last_name].filter(Boolean).join(" ") || "Unknown"}
                    </option>
                  ))}
                </select>
              </div>

              {bowlerWicketTypes.has(ball.wicket_type) && (
                <div>
                  <label className="mr-2">Dismissed By (Bowler)</label>
                  <select
                    value={ball.dismissed_by_id ?? ""}
                    onChange={(e) =>
                      setBall((prev) => ({
                        ...prev,
                        dismissed_by_id: e.target.value || null,
                      }))
                    }
                  >
                    <option value="" className="bg-black text-white">
                      Select bowler
                    </option>
                    {players?.bowlers?.map((p) => (
                      <option
                        key={p.id}
                        value={p.id}
                        className="bg-black text-white"
                      >
                        {p.first_name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {isCaught && (
                <div>
                  <label className="mr-2">Caught By</label>
                  <select
                    value={ball.caught_by_id ?? ""}
                    onChange={(e) =>
                      setBall((prev) => ({
                        ...prev,
                        caught_by_id: e.target.value || null,
                      }))
                    }
                  >
                    <option value="" className="bg-black text-white">
                      Select fielder
                    </option>
                    {players?.bowlers?.map((p) => (
                      <option
                        key={p.id}
                        value={p.id}
                        className="bg-black text-white"
                      >
                        {p.first_name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {isStumped && (
                <div>
                  <label className="mr-2">Stumped By</label>
                  <select
                    value={ball.stumped_by_id ?? ""}
                    onChange={(e) =>
                      setBall((prev) => ({
                        ...prev,
                        stumped_by_id: e.target.value || null,
                      }))
                    }
                  >
                    <option value="" className="bg-black text-white">
                      Select wicket-keeper
                    </option>
                    {players?.bowlers?.map((p) => (
                      <option
                        key={p.id}
                        value={p.id}
                        className="bg-black text-white"
                      >
                        {p.first_name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {isRunOut && (
                <div>
                  <label className="mr-2">Run Out Fielder 1</label>
                  <select
                    value={ball.run_out_fielder_1_id ?? ""}
                    onChange={(e) =>
                      setBall((prev) => ({
                        ...prev,
                        run_out_fielder_1_id: e.target.value || null,
                      }))
                    }
                  >
                    <option value="" className="bg-black text-white">
                      Select fielder
                    </option>
                    {players?.bowlers?.map((p) => (
                      <option
                        key={p.id}
                        value={p.id}
                        className="bg-black text-white"
                      >
                        {p.first_name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {isRunOut && (
                <div>
                  <label className="mr-2">Run Out Fielder 2 (Optional)</label>
                  <select
                    value={ball.run_out_fielder_2_id ?? ""}
                    onChange={(e) =>
                      setBall((prev) => ({
                        ...prev,
                        run_out_fielder_2_id: e.target.value || null,
                      }))
                    }
                  >
                    <option value="" className="bg-black text-white">
                      Select fielder
                    </option>
                    {players?.bowlers?.map((p) => (
                      <option
                        key={p.id}
                        value={p.id}
                        className="bg-black text-white"
                      >
                        {p.first_name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="text-xs text-text-secondary">
                  Decision By
                </label>
                <select
                  value={ball.decision_given_by_umpire ?? ""}
                  onChange={(e) =>
                    setBall((prev) => ({
                      ...prev,
                      decision_given_by_umpire: e.target.value || null,
                      drs: {
                        ...prev.drs,
                        decision_given_by_umpire: e.target.value || null,
                      },
                    }))
                  }
                  className="bg-bg-secondary text-text-primary px-2 py-1 rounded w-full"
                >
                  <option value="">None</option>
                  {(umpires || []).map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name || u.short_name || u.id}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>
      )}

      {moreOptionsOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-bg-primary rounded-2xl max-w-md w-full border border-bg-secondary shadow-2xl p-6 modal-panel">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold text-text-primary">
                More Options
              </h3>
              <button
                onClick={() => setMoreOptionsOpen(false)}
                className="text-text-secondary hover:text-text-primary transition-colors"
              >
                ✕
              </button>
            </div>
            <div className="space-y-3">
              <button onClick={handleEndCurrentInnings} className="w-full">
                END CURRENT INNINGS
              </button>
              <button onClick={handleEndCurrentMatch} className="w-full">
                END CURRENT MATCH
              </button>
              <div className="mt-2">
                <div className="text-text-secondary mb-2">Break After This Ball</div>
                <button
                  onClick={() =>
                    setBall((prev) => ({
                      ...prev,
                      release: {
                        ...prev.release,
                        is_break: !prev.release?.is_break,
                        break_type: prev.release?.is_break
                          ? ""
                          : (prev.release?.break_type || ""),
                      },
                    }))
                  }
                  className={`w-full py-2 rounded ${
                    ball.release?.is_break
                      ? "bg-[#41264E] text-white"
                      : "bg-bg-secondary text-text-primary"
                  }`}
                >
                  {ball.release?.is_break
                    ? "BREAK SELECTED"
                    : "MARK BREAK AFTER THIS BALL"}
                </button>
                {ball.release?.is_break && (
                  <select
                    value={ball.release?.break_type ?? ""}
                    onChange={(e) =>
                      setBall((prev) => ({
                        ...prev,
                        release: {
                          ...prev.release,
                          break_type: e.target.value,
                        },
                      }))
                    }
                    className="w-full mt-2 bg-bg-secondary text-text-primary px-2 py-2 rounded"
                  >
                    <option value="">Select break type</option>
                    {BREAK_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                )}
              </div>
              <div className="mt-2">
                <div className="text-text-secondary mb-2">Apply DLS</div>
                <div className="flex gap-2 mb-2">
                  <input
                    type="number"
                    value={dlsRuns}
                    onChange={(e) => setDlsRuns(e.target.value)}
                    placeholder="Revised target"
                    className="w-full bg-bg-secondary text-text-primary px-2 py-1 rounded"
                  />
                  <input
                    type="number"
                    value={dlsOvers}
                    onChange={(e) => setDlsOvers(e.target.value)}
                    placeholder="Revised overs"
                    className="w-full bg-bg-secondary text-text-primary px-2 py-1 rounded"
                  />
                </div>
                <button onClick={handleApplyDls} className="w-full">
                  APPLY DLS
                </button>
              </div>
              <div className="mt-4">
                <div className="text-text-secondary mb-2">Penalty Runs</div>
                <div className="grid grid-cols-2 gap-2 text-xs text-text-secondary mb-1">
                  <div>Runs</div>
                  <div>Awarded To</div>
                </div>
                <div className="flex gap-2 mb-2">
                  <input
                    type="number"
                    value={penaltyRuns}
                    onChange={(e) => setPenaltyRuns(e.target.value)}
                    placeholder="Runs"
                    className="w-full bg-bg-secondary text-text-primary px-2 py-1 rounded"
                  />
                  <select
                    value={penaltyAwardedTo}
                    onChange={(e) => setPenaltyAwardedTo(e.target.value)}
                    className="w-full bg-bg-secondary text-text-primary px-2 py-1 rounded"
                  >
                    <option value="BATTING">Batting</option>
                    <option value="BOWLING">Bowling</option>
                  </select>
                </div>
                <div className="text-xs text-text-secondary mb-1">Reason</div>
                <div className="flex gap-2 mb-2">
                  <select
                    value={penaltyReason}
                    onChange={(e) => setPenaltyReason(e.target.value)}
                    className="w-full bg-bg-secondary text-text-primary px-2 py-1 rounded"
                  >
                    <option value="">Select reason</option>
                    <option value="HELMET_ON_GROUND">Helmet on ground</option>
                    <option value="OBSTRUCTING_FIELD">
                      Obstructing the field
                    </option>
                    <option value="DAMAGE_PITCH">Damaging the pitch</option>
                    <option value="DANGEROUS_PLAY">Dangerous play</option>
                    <option value="TIME_WASTING">Time wasting</option>
                    <option value="UNFAIR_PLAY">Unfair play</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>
                {penaltyReason === "OTHER" && (
                  <input
                    type="text"
                    value={penaltyReasonOther}
                    onChange={(e) => setPenaltyReasonOther(e.target.value)}
                    placeholder="Other reason"
                    className="w-full bg-bg-secondary text-text-primary px-2 py-1 rounded mb-2"
                  />
                )}
                <button onClick={handleApplyPenalty} className="w-full">
                  APPLY PENALTY
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {followOnModalOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-bg-primary rounded-2xl max-w-md w-full border border-bg-secondary shadow-2xl p-6 modal-panel">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold text-text-primary">
                Follow-On Decision
              </h3>
              <button
                onClick={() => setFollowOnModalOpen(false)}
                className="text-text-secondary hover:text-text-primary transition-colors"
              >
                ✕
              </button>
            </div>
            <div className="text-text-secondary mb-4 text-sm">
              Do you want to enforce the follow-on for the next innings?
            </div>
            <div className="flex gap-2">
              <button
                onClick={async () => {
                  setFollowOnModalOpen(false);
                  await handleStartNextInningsWithFollowOn(true);
                }}
                className="w-full py-2 rounded bg-button-primary text-text-primary"
              >
                Enforce Follow-On
              </button>
              <button
                onClick={async () => {
                  setFollowOnModalOpen(false);
                  await handleStartNextInningsWithFollowOn(false);
                }}
                className="w-full py-2 rounded bg-bg-secondary text-text-primary"
              >
                Start Normal Innings
              </button>
            </div>
          </div>
        </div>
      )}

      {superOverModalOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-bg-primary rounded-2xl max-w-md w-full border border-bg-secondary shadow-2xl p-6 modal-panel">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold text-text-primary">
                Match Tied
              </h3>
              <button
                onClick={() => setSuperOverModalOpen(false)}
                className="text-text-secondary hover:text-text-primary transition-colors"
              >
                ✕
              </button>
            </div>
            <div className="text-text-secondary mb-4 text-sm">
              Start a super over or end the match as a tie?
            </div>
            <div className="flex gap-2">
              <button
                onClick={async () => {
                  setSuperOverModalOpen(false);
                  await handleStartSuperOver();
                }}
                className="w-full py-2 rounded bg-button-primary text-text-primary"
              >
                Start Super Over
              </button>
              <button
                onClick={async () => {
                  setSuperOverModalOpen(false);
                  await handleEndCurrentMatch();
                }}
                className="w-full py-2 rounded bg-bg-secondary text-text-primary"
              >
                End Match
              </button>
            </div>
          </div>
        </div>
      )}

      {umpireModalOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-bg-primary rounded-2xl max-w-md w-full border border-bg-secondary shadow-2xl modal-panel">
            <div className="p-6 border-b border-bg-secondary flex items-center justify-between">
              <h3 className="text-xl font-semibold text-text-primary">
                Select Umpires
              </h3>
              <button
                onClick={() => {
                  setUmpireModalOpen(false);
                  setUmpirePromptDismissed(true);
                }}
                className="text-text-secondary hover:text-text-primary transition-colors"
              >
                ✕
              </button>
            </div>
            <div className="p-6 space-y-3">
              <div>
                <label className="text-xs text-text-secondary">
                  Bowler End
                </label>
                <select
                  value={umpireBowlerEndId ?? ""}
                  onChange={(e) => setUmpireBowlerEndId(e.target.value || null)}
                  className="w-full bg-bg-secondary text-text-primary px-2 py-1 rounded"
                >
                  <option value="">None</option>
                  {(umpires || []).map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.short_name || u.name || u.id}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs text-text-secondary">
                  Square Leg
                </label>
                <select
                  value={umpireSquareLegId ?? ""}
                  onChange={(e) => setUmpireSquareLegId(e.target.value || null)}
                  className="w-full bg-bg-secondary text-text-primary px-2 py-1 rounded"
                >
                  <option value="">None</option>
                  {(umpires || []).map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.short_name || u.name || u.id}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => {
                    setUmpireBowlerEndId(null);
                    setUmpireSquareLegId(null);
                  }}
                  className="w-full py-2 rounded bg-bg-secondary text-text-primary"
                >
                  Clear
                </button>
                <button
                  onClick={() => {
                    setUmpireModalOpen(false);
                    setUmpirePromptDismissed(true);
                  }}
                  className="w-full py-2 rounded bg-button-primary text-text-primary"
                >
                  Done
                </button>
                <button
                  onClick={() => {
                    setUmpireModalOpen(false);
                    setUmpirePromptDismissed(true);
                  }}
                  className="w-full py-2 rounded bg-bg-secondary text-text-primary"
                >
                  Skip
                </button>
              </div>
              <div className="text-[10px] text-text-secondary">
                If only one umpire is selected, they will remain at bowler end.
              </div>
            </div>
          </div>
        </div>
      )}

      {wicketKeeperModalOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-bg-primary rounded-2xl max-w-md w-full border border-bg-secondary shadow-2xl modal-panel">
            <div className="p-6 border-b border-bg-secondary flex items-center justify-between">
              <h3 className="text-xl font-semibold text-text-primary">
                Select Wicket Keeper
              </h3>
              <button
                onClick={() => setWicketKeeperModalOpen(false)}
                className="text-text-secondary hover:text-text-primary transition-colors"
              >
                ✕
              </button>
            </div>
            <div className="p-6 space-y-3 max-h-96 overflow-y-auto">
              {(players?.bowlers ?? []).length === 0 ? (
                <div className="text-text-secondary">No players available</div>
              ) : (
                players.bowlers.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => {
                      setWicketKeeperId(p.id);
                      setWicketKeeperModalOpen(false);
                    }}
                    className="w-full text-left px-4 py-3 bg-bg-main text-text-primary rounded-lg border border-bg-secondary hover:border-button-primary/30 transition-colors"
                  >
                    {p.first_name}
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ActivityTracker({ data = {}, selected, setSelected, disabled = false }) {
  const subgroups = data.options ? Object.entries(data.options) : [];
  const items = data.items ?? [];

  return (
    <div className={disabled ? "opacity-50" : ""}>
      {items.length > 0 ? (
        items.map((item, index) => (
          <p
            key={index}
            onClick={() => !disabled && setSelected(item)}
            className={`px-2 py-1 rounded ${
              disabled ? "cursor-not-allowed bg-bg-secondary/30 text-text-secondary" : "cursor-pointer"
            } ${
              selected === item
                ? "bg-green-700 text-white"
                : "bg-bg-secondary/50"
            }`}
          >
            {item}
          </p>
        ))
      ) : subgroups.length === 1 ? (
        subgroups[0][1].map((item, index) => (
          <p
            key={index}
            onClick={() => !disabled && setSelected(item)}
            className={`px-2 py-1 rounded ${
              disabled ? "cursor-not-allowed bg-bg-secondary/30 text-text-secondary" : "cursor-pointer"
            } ${
              selected === item
                ? "bg-green-700 text-white"
                : "bg-bg-secondary/50"
            }`}
          >
            {item}
          </p>
        ))
      ) : (
        subgroups.map(([group, items]) => (
          <div key={group} className="mb-2">
            <p className="px-4 py-1 bg-bg-main opacity-35 rounded">{group}</p>
            <div className="pl-4">
              {items.map((item, index) => (
                <p
                  key={index}
                  onClick={() => !disabled && setSelected(item)}
                  className={`px-2 rounded my-1 ${
                    disabled ? "cursor-not-allowed bg-bg-secondary/30 text-text-secondary" : "cursor-pointer"
                  } ${
                    selected === item
                      ? "bg-green-700 text-white"
                      : "bg-bg-secondary/50"
                  }`}
                >
                  {item}
                </p>
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
