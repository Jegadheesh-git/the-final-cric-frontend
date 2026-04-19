# Ball-by-Ball Payload Guide

This document describes the **expected payload** for a single delivery recorded via:
`POST /api/ballbyball/record-single-ball-delivery/`

The backend is authoritative. The frontend sends **only event facts**.

---

## Required Fields

| Field | Type | Description |
|---|---|---|
| `match_id` | UUID | Match identifier |
| `striker` | UUID | Striker player id |
| `non_striker` | UUID | Non-striker player id |
| `bowler` | UUID | Bowler player id |
| `completed_runs` | Integer | Runs physically completed by running |
| `is_wide` | Boolean | True if delivery is a wide |
| `is_no_ball` | Boolean | True if delivery is a no-ball |
| `is_bye` | Boolean | True if runs are byes |
| `is_leg_bye` | Boolean | True if runs are leg-byes |

**Rules:**
- `is_wide` cannot be combined with `is_bye` or `is_leg_bye`.
- Only `RUN_OUT` can dismiss a non-striker.

---

## Optional Wicket Fields

| Field | Type | Description |
|---|---|---|
| `wicket_type` | String | One of `BOWLED`, `LBW`, `CAUGHT`, `RUN_OUT`, `STUMPED`, `HIT_WICKET`, `RETIRED_HURT`, `OBSTRUCTING_FIELD`, `HANDLED_BALL`, `TIMED_OUT` |
| `dismissed_player_id` | UUID | Player dismissed |
| `dismissed_by_id` | UUID | Bowler credited (if applicable) |
| `caught_by_id` | UUID | Fielder who caught |
| `stumped_by_id` | UUID | Wicket keeper who stumped |
| `run_out_fielder_1_id` | UUID | Primary run-out fielder |
| `run_out_fielder_2_id` | UUID | Secondary run-out fielder |

---

## Optional Analytics / Spatial / Trajectory / Release / Video

All of these are **optional** and can be omitted entirely.

### `analytics` (object)
```json
{
  "delivery_type": "yorker",
  "crease_movement": "wide",
  "shot_connection": "perfect",
  "bat_subject": "middle",
  "stroke": "drive",
  "keeper_activity": "standing_back",
  "fielding_activity": "slip_catch",
  "batsman_activity": "front_foot",
  "umpire_activity": "signal"
}
```

### `spatial` (object)
```json
{
  "shot_zone_x": 0.42,
  "shot_zone_y": 0.61,
  "wagon_wheel_x": 0.12,
  "wagon_wheel_y": 0.88
}
```

### `trajectory` (array of objects)
```json
[
  {"sequence_index": 1, "x": 0.1, "y": 0.2, "z": 1.8, "time_ms": 0},
  {"sequence_index": 2, "x": 0.2, "y": 0.3, "z": 1.6, "time_ms": 40}
]
```

### `release` (object)
```json
{
  "bowler_release_x": 0.3,
  "bowler_release_y": 0.7,
  "bowler_release_position": "over_arm",
  "wicket_keeper_position": "standing_back"
}
```

### `video` (object)
```json
{
  "video_source_id": "cam-1",
  "video_start_ms": 120030,
  "video_end_ms": 120890,
  "camera_angle": "end_on"
}
```

---

## Full Example Payload (No Wicket)
```json
{
  "match_id": "f8f90b2e-9999-4c0b-aaaa-222222222222",
  "striker": "batter-uuid-1",
  "non_striker": "batter-uuid-2",
  "bowler": "bowler-uuid-1",
  "completed_runs": 2,
  "is_wide": false,
  "is_no_ball": false,
  "is_bye": false,
  "is_leg_bye": false
}
```

## Full Example Payload (Wicket + Analytics + Trajectory)
```json
{
  "match_id": "f8f90b2e-9999-4c0b-aaaa-222222222222",
  "striker": "batter-uuid-1",
  "non_striker": "batter-uuid-2",
  "bowler": "bowler-uuid-1",
  "completed_runs": 0,
  "is_wide": false,
  "is_no_ball": false,
  "is_bye": false,
  "is_leg_bye": false,

  "wicket_type": "CAUGHT",
  "dismissed_player_id": "batter-uuid-1",
  "dismissed_by_id": "bowler-uuid-1",
  "caught_by_id": "fielder-uuid-3",

  "analytics": {
    "delivery_type": "short_ball",
    "stroke": "pull"
  },

  "trajectory": [
    {"sequence_index": 1, "x": 0.05, "y": 0.22, "z": 1.7, "time_ms": 0},
    {"sequence_index": 2, "x": 0.15, "y": 0.31, "z": 1.4, "time_ms": 30}
  ]
}
```
