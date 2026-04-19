import { useMemo, useState } from "react";
import { BOUNDARY_RADIUS, CENTER } from "./constants";
import { generateRegions } from "./regionGenerator";
import { resolvePosition } from "./positionResolver";
import { polarToCartesian } from "./geometry";

function getHeatColor(intensity) {
  if (intensity == null) return "transparent";
  //const clamped = Math.max(0, Math.min(1, intensity));
  const clamped = 0;
  return `rgba(0, 200, 83, ${0.15 + clamped * 0.55})`;
}

function getPositionColor(positionName) {
  if (!positionName) return "#80AF81";
  return "#1A5319";
  const pos = positionName.toLowerCase();

  if (
    pos.includes("bowler") ||
    pos.includes("wicket keeper") ||
    pos.includes("long stop")
  ) {
    return "#1A5319";
  }
  if (pos.includes("mid off") || pos.includes("mid on")) {
    return "#80AF81";
  }
  if (pos.includes("long off") || pos.includes("long on")) {
    return "#1A5319";
  }
  if (pos.includes("extra cover") || pos.includes("cover")) {
    return "#508D4E";
  }
  if (pos.includes("deep cover") || pos.includes("sweeper")) {
    return "#1A5319";
  }
  if (pos.includes("point")) {
    return "#80AF81";
  }
  if (
    pos.includes("slip") ||
    pos.includes("gully") ||
    pos.includes("third man") ||
    pos.includes("short third")
  ) {
    return "#508D4E";
  }
  if (pos.includes("fine")) {
    return "#80AF81";
  }
  if (pos.includes("square leg") || pos.includes("backward square")) {
    return "#508D4E";
  }
  if (pos.includes("deep mid wicket")) {
    return "#1A5319";
  }
  if (pos.includes("mid wicket") || pos.includes("mid-wicket")) {
    return "#508D4E";
  }
  if (pos.includes("silly")) {
    return "#D6EFD8";
  }

  return "#80AF81";
}

export default function CricketFieldEngine({
  batterHand = "RIGHT",
  selectedRegionId,
  onRegionSelect,
  heatmapData = {},
  showRegionLabels = false,
}) {
  const regions = useMemo(() => generateRegions(), []);
  const [hoveredRegionId, setHoveredRegionId] = useState(null);

  // Bowler: slice 0, band 2 → angle 0 = bottom of field
  const bowlerPos = polarToCartesian(0, 20);
  // Keeper: directly behind batter → angle 180 = top of field
  const keeperPos = polarToCartesian(180, 6);

  const selectedRegion = useMemo(() => {
    if (!selectedRegionId) return null;

    if (selectedRegionId === "bowler") {
      return {
        regionId: "bowler",
        center: bowlerPos,
        position: "Bowler",
        sliceIndex: 0,
        bandIndex: 2,
      };
    }
    if (selectedRegionId === "wicket-keeper") {
      return {
        regionId: "wicket-keeper",
        center: keeperPos,
        position: "Wicket Keeper",
        sliceIndex: 24,
        bandIndex: 0,
      };
    }

    const region = regions.find((r) => r.regionId === selectedRegionId);
    if (!region) return null;

    const midAngle = (region.startAngle + region.endAngle) / 2;
    const midRadius = (region.innerRadius + region.outerRadius) / 2;
    return {
      ...region,
      center: polarToCartesian(midAngle, midRadius),
      position: resolvePosition(
        region.sliceIndex,
        region.bandIndex,
        batterHand,
      ),
    };
  }, [batterHand, bowlerPos, keeperPos, regions, selectedRegionId]);

  const baseFill = "#80AF81";
  const selectedFill = "rgba(255, 255, 0, 0.7)";

  return (
    <svg viewBox="0 0 100 100" className="w-full h-full">
      <defs>
        <filter id="segGlow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow
            dx="0"
            dy="0"
            stdDeviation="1.2"
            floodColor="#ffff00"
            floodOpacity="0.9"
          />
        </filter>
      </defs>
      {/* Field background + boundary */}
      <circle
        cx={CENTER.x}
        cy={CENTER.y}
        r={BOUNDARY_RADIUS}
        fill="#1A5319"
        stroke="#D6EFD8"
        strokeWidth="0.4"
      />
      {/* 30-yard circle */}
      <circle
        cx={CENTER.x}
        cy={CENTER.y}
        r="25.833"
        fill="none"
        stroke="#D6EFD8"
        strokeWidth="0.3"
        strokeDasharray="1.2,0.8"
      />
      {/* Pitch */}
      <rect
        x="47.5"
        y="32.5"
        width="5"
        height="18.333"
        rx="0.5"
        fill="#c8a96e"
        opacity="0.9"
      />
      {/* Crease lines */}
      <line
        x1="46.333"
        y1="45"
        x2="53.667"
        y2="45"
        stroke="white"
        strokeWidth="0.3"
      />
      <line
        x1="46.333"
        y1="38.333"
        x2="53.667"
        y2="38.333"
        stroke="white"
        strokeWidth="0.3"
      />
      {/* Stumps bottom (batter) */}
      <line
        x1="49.167"
        y1="44.667"
        x2="49.167"
        y2="46.333"
        stroke="#333"
        strokeWidth="0.4"
      />
      <line
        x1="50"
        y1="44.667"
        x2="50"
        y2="46.333"
        stroke="#333"
        strokeWidth="0.4"
      />
      <line
        x1="50.833"
        y1="44.667"
        x2="50.833"
        y2="46.333"
        stroke="#333"
        strokeWidth="0.4"
      />
      {/* Stumps top (bowler) */}
      <line
        x1="49.167"
        y1="37"
        x2="49.167"
        y2="38.667"
        stroke="#333"
        strokeWidth="0.4"
      />
      <line
        x1="50"
        y1="37"
        x2="50"
        y2="38.667"
        stroke="#333"
        strokeWidth="0.4"
      />
      <line
        x1="50.833"
        y1="37"
        x2="50.833"
        y2="38.667"
        stroke="#333"
        strokeWidth="0.4"
      />
      {/* Batter marker */}
      <circle
        cx="50"
        cy="45.667"
        r="0.833"
        fill="#e74c3c"
        stroke="white"
        strokeWidth="0.3"
      />

      {/* All field regions */}
      {regions.map((r) => {
        const positionName = resolvePosition(
          r.sliceIndex,
          r.bandIndex,
          batterHand,
        );
        const intensity = heatmapData[r.regionId];
        const isSelected = selectedRegionId === r.regionId;
        const midAngle = (r.startAngle + r.endAngle) / 2;
        const midRadius = (r.innerRadius + r.outerRadius) / 2;
        const labelPos = polarToCartesian(midAngle, midRadius);
        const baseColor = getPositionColor(positionName);
        const isHovered = hoveredRegionId === r.regionId;

        return (
          <g key={r.regionId}>
            <path
              d={r.path}
              fill={
                isSelected
                  ? selectedFill
                  : intensity != null
                    ? getHeatColor(intensity)
                    : baseColor || baseFill
              }
              stroke={isSelected || isHovered ? "#ffff00" : "rgba(0,0,0,0.35)"}
              strokeWidth={isSelected || isHovered ? "0.6" : "0.2"}
              filter={isSelected || isHovered ? "url(#segGlow)" : "none"}
              style={{ cursor: "pointer" }}
              onMouseEnter={() => setHoveredRegionId(r.regionId)}
              onMouseLeave={() => setHoveredRegionId(null)}
              onClick={() =>
                onRegionSelect?.({
                  regionId: r.regionId,
                  sliceIndex: r.sliceIndex,
                  bandIndex: r.bandIndex,
                  position: positionName,
                })
              }
            />
            {showRegionLabels && (
              <text
                x={labelPos.x}
                y={labelPos.y}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize="1.8"
                fill="rgba(255,255,255,0.65)"
                style={{ pointerEvents: "none" }}
              >
                {r.regionId}
              </text>
            )}
          </g>
        );
      })}

      {/* Selection indicator */}
      {selectedRegion?.center && (
        <>
          <line
            x1={CENTER.x}
            y1={CENTER.y}
            x2={selectedRegion.center.x}
            y2={selectedRegion.center.y}
            stroke="rgba(255, 0, 0, 0.7)"
            strokeWidth="0.6"
          />
          <circle
            cx={selectedRegion.center.x}
            cy={selectedRegion.center.y}
            r="1.6"
            fill="rgba(255, 0, 0, 0.9)"
            stroke="rgba(255,255,255,0.4)"
            strokeWidth="0.2"
          />
        </>
      )}

      {/* Bowler marker */}
      <circle
        cx={bowlerPos.x}
        cy={bowlerPos.y}
        r="2.2"
        fill={
          selectedRegionId === "bowler"
            ? selectedFill
            : "rgba(231, 76, 60, 0.75)"
        }
        stroke={selectedRegionId === "bowler" ? "#ffff00" : "rgba(0,0,0,0.4)"}
        style={{ cursor: "pointer" }}
        onClick={() =>
          onRegionSelect?.({
            regionId: "bowler",
            sliceIndex: 0,
            bandIndex: 2,
            position: "Bowler",
          })
        }
      />

      {/* Wicket Keeper marker */}
      <circle
        cx={keeperPos.x}
        cy={keeperPos.y}
        r="2.2"
        fill={
          selectedRegionId === "wicket-keeper"
            ? selectedFill
            : "rgba(231, 76, 60, 0.75)"
        }
        stroke={
          selectedRegionId === "wicket-keeper"
            ? "#ffff00"
            : "rgba(0,0,0,0.4)"
        }
        style={{ cursor: "pointer" }}
        onClick={() =>
          onRegionSelect?.({
            regionId: "wicket-keeper",
            sliceIndex: 24,
            bandIndex: 0,
            position: "Wicket Keeper",
          })
        }
      />
    </svg>
  );
}
