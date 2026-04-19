/**
 * ZUSTAND STORE: Scoring Store
 *
 * RESPONSIBILITY:
 * - Hold backend-authoritative state
 *
 * MUST NEVER:
 * - Store ball input
 * - Store UI flags
 * - Compute cricket logic
 */

import { create } from "zustand";

export const useScoringStore = create(() => ({
  aggregate: null,
  battingStats: [],
  bowlingStats: [],
  actions: {},
  events: {},
  matchEnded: false,
  matchTitle: "",
  battingTeamName: "",
  bowlingTeamName: "",
  battingTeamId: null,
  bowlingTeamId: null,
  inningsId: null,
  currentInningsNumber: null,
  players: {
    batters: [],
    bowlers: []
  },
  umpires: []
}));

