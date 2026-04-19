# Match Start Scoring Flow

This document explains what actually happens after Playing XI is set and the scorer clicks the start action from the match list.

It covers:
- the current frontend click flow
- the backend endpoints involved
- request and response structures
- the session bootstrap sequence that lands the user on the ball-by-ball scoring screen
- one important implementation caveat in the current backend

---

## 1. Entry Point From Match List

### Frontend screen
- `src/pages/cricket/matches/List.jsx`

### What the user clicks
From the matches table, each row exposes:
- `Toss`
- `Playing XI`
- `Start Ball by Ball`

The `Start Ball by Ball` button does this:

```js
navigate(`/cricket/matches/${row.id}/confirm-scoring`)
```

Important:
- This does not directly start scoring with a backend API call.
- It first opens a confirmation page that verifies the match is ready.

---

## 2. Preconditions Before Start

The current start flow expects these match conditions to already be true:
- match mode is `ONLINE`
- match state is `READY` or `IN_PROGRESS`
- toss exists
- Playing XI exists for both teams

Those conditions are enforced by the ball-by-ball verification endpoint, not only by the UI.

### Related setup endpoints

#### Save Playing XI
**Endpoint**
- `PUT /api/matches/matches/{match_id}/playing-xi/`

**Request**
```json
{
  "team_id": "team-uuid",
  "players": [
    {
      "player_id": "player-uuid-1",
      "batting_position": 1,
      "is_captain": true,
      "is_wicket_keeper": false
    },
    {
      "player_id": "player-uuid-2",
      "batting_position": 2,
      "is_captain": false,
      "is_wicket_keeper": true
    }
  ]
}
```

**Response**
```json
{
  "status": "playing xi set"
}
```

Rules enforced by serializer:
- at least 11 players
- batting positions must be sequential from `1..n`
- exactly one captain

#### Save Toss
**Endpoint**
- `POST /api/matches/matches/{match_id}/toss/`

**Request**
```json
{
  "won_by": "team-uuid",
  "decision": "BAT"
}
```

**Response**
```json
{
  "status": "toss completed"
}
```

---

## 3. Actual Click Flow

The current live flow is:

1. Match list is loaded.
2. User clicks `Start Ball by Ball`.
3. Frontend navigates to `/cricket/matches/:id/confirm-scoring`.
4. Confirm page calls verify endpoint.
5. If verification succeeds, user clicks `Proceed`.
6. Frontend calls initialise session endpoint.
7. Frontend navigates to `/ball/scoring/:id`.
8. Scoring page loads the active session state with a GET call.

---

## 4. Endpoint-by-Endpoint Flow

## Step A. Load all matches

### Frontend caller
- `src/api/matches.api.js`
- used by `src/pages/cricket/matches/List.jsx`

### Endpoint
- `GET /api/matches/list/?page={page}`

### Request
No request body. Example:

```http
GET /api/matches/list/?page=1
```

### Response shape
The page consumes a paginated list response. The exact list serializer is not defined in the web client, but the UI expects a structure like:

```json
{
  "count": 25,
  "next": "http://.../api/matches/list/?page=2",
  "previous": null,
  "results": [
    {
      "id": "match-uuid",
      "match_label": "India vs Australia on 2026-03-20 (Series Name)",
      "match_type_name": "T20",
      "match_mode": "ONLINE"
    }
  ]
}
```

The important field for start flow is:
- `id`: used to build `/cricket/matches/{id}/confirm-scoring`

---

## Step B. Verify that match is ready for ball-by-ball scoring

### Frontend caller
- `src/pages/ballbyball/ConfirmMatch.jsx`
- API wrapper: `src/api/ballbyball.api.js -> verifyMatchReady(matchId)`

### Endpoint
- `POST /api/ballbyball/verify-match-is-ready-for-ball-by-ball-scoring/`

### Request
```json
{
  "match_id": "match-uuid"
}
```

### What backend checks
The backend verifies:
- `match_id` is present
- match exists
- scorer has ownership/permission
- `match.match_mode == "ONLINE"`
- `match.state in ("READY", "IN_PROGRESS")`
- toss exists
- both teams have Playing XI entries

### Success response
```json
{
  "allowed": true,
  "id": "match-uuid",
  "team1": "team1-uuid",
  "team2": "team2-uuid",
  "match_type": "match-type-uuid",
  "playing_xi": {
    "team1-uuid": [
      {
        "player_id": "player-uuid-1",
        "batting_position": 1,
        "is_captain": true,
        "is_wicket_keeper": false
      }
    ],
    "team2-uuid": [
      {
        "player_id": "player-uuid-12",
        "batting_position": 1,
        "is_captain": true,
        "is_wicket_keeper": true
      }
    ]
  },
  "team1_name": "Team 1",
  "team2_name": "Team 2",
  "match_date": "2026-03-20",
  "match_title": "Team 1 vs Team 2 (Series Name) on 2026-03-20",
  "team1_players": [
    {
      "player_id": "player-uuid-1",
      "player__first_name": "A",
      "player__last_name": "B"
    }
  ],
  "team2_players": [
    {
      "player_id": "player-uuid-12",
      "player__first_name": "X",
      "player__last_name": "Y"
    }
  ]
}
```

### Failure responses

#### Missing match id
```json
{
  "allowed": false,
  "reason": "match_id required"
}
```

#### Match not found
```json
{
  "allowed": false,
  "reason": "Match not found"
}
```

#### Match not online
```json
{
  "allowed": false,
  "reason": "Match not ONLINE"
}
```

#### Match not ready
```json
{
  "allowed": false,
  "reason": "Match not ready"
}
```

#### Toss not completed
```json
{
  "allowed": false,
  "reason": "Toss not completed"
}
```

#### Playing XI incomplete
```json
{
  "allowed": false,
  "reason": "Playing XI incomplete"
}
```

### Frontend behavior
- If `allowed` is false or the request fails, the user stays on the confirm page and sees the reason.
- If `allowed` is true, the page shows both Playing XIs and enables `Proceed`.

---

## Step C. Initialise or resume the ball-by-ball session

### Frontend caller
- `src/pages/ballbyball/ConfirmMatch.jsx`
- API wrapper: `src/api/ballbyball.api.js -> initialiseSession(matchId)`

### Endpoint
- `POST /api/ballbyball/initialise-ball-by-ball-session/`

### Request
```json
{
  "match_id": "match-uuid"
}
```

### Backend behavior
The backend:
- validates scorer ownership
- checks for an already active innings
- if active innings exists, returns it
- if no active innings exists:
  - reuses first innings if one already exists, or
  - creates innings 1
- sets match state to `IN_PROGRESS`

### Success response
```json
{
  "match_id": "match-uuid",
  "innings_id": "innings-uuid",
  "match_ended": false,
  "match_title": "Team 1 vs Team 2 (Series Name) on 2026-03-20",
  "batting_team_name": "Team 1",
  "bowling_team_name": "Team 2",
  "current_innings_number": 1,
  "umpires": [
    {
      "id": "umpire-uuid",
      "name": "Umpire Full Name",
      "short_name": "U. Name",
      "last_name": "Name"
    }
  ]
}
```

### What frontend does next
Immediately after this call, frontend navigates to:

```text
/ball/scoring/{match_id}
```

---

## Step D. Load the active scoring session state

### Frontend caller
- `src/hooks/useBallSession.js`
- API wrapper: `src/api/ballbyball.api.js -> loadSession(matchId)`

### Endpoint
- `GET /api/ballbyball/initialise-ball-by-ball-session/?match_id={match_id}`

### Request
```http
GET /api/ballbyball/initialise-ball-by-ball-session/?match_id=match-uuid
```

### Normal response
```json
{
  "match_id": "match-uuid",
  "innings_id": "innings-uuid",
  "batting_team_id": "team1-uuid",
  "bowling_team_id": "team2-uuid",
  "aggregate": {
    "runs": 0,
    "wickets": 0,
    "legal_balls": 0,
    "completed_overs": 0,
    "extras": 0,
    "extra_penalty_runs": 0,
    "current_striker": null,
    "current_non_striker": null,
    "current_bowler": null,
    "is_chasing": false,
    "target_runs": null,
    "revised_target_runs": null,
    "target_achieved": false
  },
  "batting_stats": [],
  "bowling_stats": [],
  "players": {
    "batters": [
      {
        "id": "player-uuid-1",
        "first_name": "A",
        "batting_hand": "RIGHT"
      }
    ],
    "bowlers": [
      {
        "id": "player-uuid-12",
        "first_name": "X",
        "bowling_hand": "RIGHT_ARM_FAST"
      }
    ]
  },
  "penalties": [],
  "actions": {
    "striker_select": true,
    "non_striker_select": true,
    "bowler_select": true,
    "new_batter_select": true,
    "new_bowler_select": true,
    "new_striker_required": true,
    "new_non_striker_required": true,
    "end_innings": false,
    "end_match": false,
    "ask_follow_on": false,
    "confirm_super_over": false
  },
  "events": {
    "wicket": false,
    "over_end": false,
    "innings_end": false,
    "match_end": false,
    "target_state": null
  },
  "next_state": {
    "striker": null,
    "non_striker": null,
    "bowler": null
  },
  "match_ended": false,
  "match_title": "Team 1 vs Team 2 (Series Name) on 2026-03-20",
  "batting_team_name": "Team 1",
  "bowling_team_name": "Team 2",
  "current_innings_number": 1,
  "umpires": [
    {
      "id": "umpire-uuid",
      "name": "Umpire Full Name",
      "short_name": "U. Name",
      "last_name": "Name"
    }
  ]
}
```

### Special fallback behavior in frontend
If this GET returns:

```json
{
  "detail": "No active innings"
}
```

with HTTP `409`, the frontend does this automatically:

1. `POST /api/ballbyball/initialise-ball-by-ball-session/`
2. retry `GET /api/ballbyball/initialise-ball-by-ball-session/?match_id=...`

This fallback lives in `src/hooks/useBallSession.js`.

---

## 5. What Changes In Backend State When Start Happens

When the scorer clicks through `Proceed`, these state changes happen server-side:

### Match
- `match.state` becomes `IN_PROGRESS`

### Innings
- if an active innings already exists, it is reused
- otherwise innings 1 is activated or created
- `start_time` is set when innings becomes active

### Aggregate
- not fully populated during POST initialise
- aggregate row is guaranteed during the session GET via `build_active_innings_read_model`

### No ball is recorded yet
At this stage:
- no delivery is stored
- no striker/non-striker/bowler is locked in yet
- those are selected next on the scoring screen

---

## 6. Important Current Implementation Caveat

### Expected business meaning
Normally, toss should determine which side bats first.

### Current actual implementation
In `start_or_resume_innings_session()`:
- if no innings exists yet, the backend creates innings 1 with:
  - `batting_team = match.team1`
  - `bowling_team = match.team2`

So right now the first innings is not derived from toss inside the ball-by-ball initialise flow.

### Impact
Even though the verify endpoint requires toss to exist, the POST initialise flow currently does not use toss to choose the opening batting team.

This means:
- the verification step checks toss completeness
- but first-innings team assignment currently defaults to `team1` batting if no innings exists yet

That is the real current behavior in code.

---

## 7. Legacy / Parallel Start Flow Still Present In Codebase

There is also an older non-ball-by-ball start path in the web client:
- `src/pages/cricket/matches/StartMatch.jsx`
- `src/api/matches.api.js -> startMatchInnings()`
- backend endpoint: `POST /api/matches/matches/{match_id}/innings/`

### Legacy request
```json
{
  "batting_team": "team-uuid"
}
```

### Legacy response
```json
{
  "status": "innings started",
  "innings_number": 1
}
```

This older path is not the one triggered by the current `Start Ball by Ball` button in the matches list.

The current live path is:
- list page
- confirm-scoring page
- verify endpoint
- initialise session endpoint
- scoring page session GET

---

## 8. Full Sequence Diagram

```text
User
  -> Match List UI
    -> GET /api/matches/list/?page=1

User clicks "Start Ball by Ball"
  -> navigate /cricket/matches/{id}/confirm-scoring

ConfirmMatch page
  -> POST /api/ballbyball/verify-match-is-ready-for-ball-by-ball-scoring/
     body: { match_id }

Backend verifies:
  - ownership
  - ONLINE mode
  - READY or IN_PROGRESS
  - toss exists
  - both Playing XIs exist

If allowed:
  -> response includes playing_xi + team/player metadata

User clicks "Proceed"
  -> POST /api/ballbyball/initialise-ball-by-ball-session/
     body: { match_id }

Backend:
  - reuse active innings or create/activate innings 1
  - set match state = IN_PROGRESS
  -> return match_id + innings_id + team names + umpires

Frontend
  -> navigate /ball/scoring/{match_id}

Scoring page
  -> GET /api/ballbyball/initialise-ball-by-ball-session/?match_id={match_id}

Backend
  -> return full active innings state:
     aggregate, stats, selectable players, actions, events, next_state
```

---

## 9. Files Responsible

### Frontend
- `src/pages/cricket/matches/List.jsx`
- `src/pages/ballbyball/ConfirmMatch.jsx`
- `src/api/ballbyball.api.js`
- `src/hooks/useBallSession.js`
- `src/router/index.jsx`

### Backend
- `apps/ballbyball/api/verify_match_is_ready_for_ball_by_ball_scoring.py`
- `apps/ballbyball/api/initialise_ball_by_ball_session.py`
- `apps/ballbyball/services/start_or_resume_innings_session.py`
- `apps/ballbyball/selectors/innings.py`
- `apps/ballbyball/selectors/players.py`
- `apps/ballbyball/serializers/match_scoring_verification_response.py`
- `apps/matches/views.py`
- `apps/matches/serializers.py`
