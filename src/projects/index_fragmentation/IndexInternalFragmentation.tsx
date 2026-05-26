import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  spring,
  Sequence,
  interpolate,
} from "remotion";

const HOP_DURATION = 90;
const FREEZE_START = HOP_DURATION * 3;

const stages = [
  {
    title: "Healthy page: fully packed",
    badge: "No internal fragmentation",
    badgeColor: "#22c55e",
    pages: [8, 8, 8, 8, 8, 8],
    types: ["ok", "ok", "ok", "ok", "ok", "ok"] as Array<
      "ok" | "warn" | "empty"
    >,
    fullness: "100%",
    waste: "0%",
    io: "0×",
    metricColor: "#22c55e",
  },
  {
    title: "Deletes punch holes in pages",
    badge: "Growing waste",
    badgeColor: "#f59e0b",
    pages: [4, 3, 5, 2, 6, 4],
    types: ["warn", "warn", "warn", "warn", "warn", "warn"] as Array<
      "ok" | "warn" | "empty"
    >,
    fullness: "50%",
    waste: "50%",
    io: "+1×",
    metricColor: "#f59e0b",
  },
  {
    title: "After rebuild: space reclaimed",
    badge: "Fragmentation cleared",
    badgeColor: "#22c55e",
    pages: [8, 8, 7, 0, 0, 0],
    types: ["ok", "ok", "ok", "empty", "empty", "empty"] as Array<
      "ok" | "warn" | "empty"
    >,
    fullness: "96%",
    waste: "4%",
    io: "0×",
    metricColor: "#22c55e",
  },
];

const IndexPage: React.FC<{
  pageLabel: string;
  usedRows: number;
  totalRows: number;
  type: "ok" | "warn" | "empty";
  enterProgress: number;
  x: number;
  y: number;
}> = ({ pageLabel, usedRows, totalRows, type, enterProgress, x, y }) => {
  const colors = {
    ok: {
      backgroundColor: "#0C447C",
      accent: "#378ADD",
      headerBg: "#0C447C",
      headerText: "#B5D4F4",
      rowColor: "#378ADD",
    },
    warn: {
      backgroundColor: "#412402",
      accent: "#EF9F27",
      headerBg: "#633806",
      headerText: "#FAC775",
      rowColor: "#EF9F27",
    },
    empty: {
      backgroundColor: "#2C2C2A",
      accent: "#5F5E5A",
      headerBg: "#444441",
      headerText: "#D3D1C7",
      rowColor: "#5F5E5A",
    },
  };

  const color = colors[type];

  const pulseEffect =
    type === "warn"
      ? {
          boxShadow: `0 0 ${20 + enterProgress * 10}px rgba(239,159,39,${
            0.4 + enterProgress * 0.3
          })`,
        }
      : {};

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%, -50%) scale(${enterProgress})`,
        opacity: enterProgress,
        width: 240,
        minHeight: 420,
        borderRadius: 24,
        border: `6px ${type === "empty" ? "dashed" : "solid"} ${color.accent}`,
        backgroundColor: color.backgroundColor,
        fontFamily: "Helvetica, Arial, sans-serif",
        ...pulseEffect,
      }}
    >
      <div
        style={{
          fontSize: 33,
          fontWeight: "bold",
          padding: "12px 18px",
          textAlign: "center",
          backgroundColor: color.headerBg,
          color: color.headerText,
          borderTopLeftRadius: 18,
          borderTopRightRadius: 18,
        }}
      >
        {pageLabel}
      </div>
      <div style={{ padding: "24px 18px" }}>
        {Array.from({ length: totalRows }).map((_, i) => {
          const isUsed = i < usedRows;
          const isFree = !isUsed && type === "warn";
          const isEmpty = !isUsed && type !== "warn";

          return (
            <div
              key={i}
              style={{
                height: 30,
                marginBottom: 6,
                borderRadius: 9,
                backgroundColor: isUsed
                  ? color.rowColor
                  : isFree
                  ? "rgba(239,159,39,0.25)"
                  : "rgba(255,255,255,0.06)",
                border: isFree ? "3px dashed #EF9F27" : "none",
              }}
            />
          );
        })}
      </div>
    </div>
  );
};

const MetricCard: React.FC<{
  label: string;
  value: string;
  color: string;
  progress: number;
}> = ({ label, value, color, progress }) => {
  return (
    <div
      style={{
        backgroundColor: "#2a2a3a",
        borderRadius: 24,
        padding: "36px 54px",
        minWidth: 480,
        opacity: progress,
        fontFamily: "Helvetica, Arial, sans-serif",
      }}
    >
      <div
        style={{
          fontSize: 42,
          color: "rgba(255,255,255,0.5)",
          marginBottom: 12,
        }}
      >
        {label}
      </div>
      <div
        style={{
          fontSize: 84,
          fontWeight: "bold",
          color: color,
        }}
      >
        {value}
      </div>
    </div>
  );
};

const HintText: React.FC<{ text: string }> = ({ text }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const progress = spring({
    frame,
    fps,
    config: { damping: 200, stiffness: 100, mass: 1 },
  });

  return (
    <div
      style={{
        fontSize: 20,
        color: "rgba(255,255,255,0.55)",
        textAlign: "center",
        position: "absolute",
        bottom: 28,
        left: 0,
        right: 0,
        opacity: progress,
        fontFamily: "Helvetica, Arial, sans-serif",
      }}
    >
      {text}
    </div>
  );
};

export const IndexInternalFragmentation: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();

  const currentStageIndex = Math.min(
    2,
    Math.floor(frame / HOP_DURATION)
  );
  const stageStart = currentStageIndex * HOP_DURATION;
  const stage = stages[currentStageIndex];

  const stepProgress =
    frame >= FREEZE_START
      ? 1
      : spring({
          frame: frame - stageStart,
          fps,
          config: { damping: 200, stiffness: 100, mass: 1 },
        });

  const startX = width / 2 - (6 * 258) / 2 + 129;
  const startY = 340;

  const hints = [
    "Fill factor 100% is ideal for read-only or append-only tables.",
    "Pages must be read in full even when half their slots are empty.",
    "REBUILD repacks rows to fill factor — monitor with sys.dm_db_index_physical_stats.",
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: "#1A1A1F" }}>
      {/* Header */}
      <div
        style={{
          fontFamily: "Helvetica, Arial, sans-serif",
          textAlign: "center",
        }}
      >
        <div
          style={{
            fontSize: 48,
            color: "#ffffff",
            fontWeight: "bold",
            paddingTop: 30,
          }}
        >
          Internal fragmentation in SQL indexes
        </div>
      </div>

      {/* Body */}
      <div
        style={{
          flex: 1,
          position: "relative",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        {/* Stage title + badge */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            marginTop: 40,
            opacity: stepProgress,
          }}
        >
          <div
            style={{
              fontSize: 32,
              color: "#ffffff",
              fontWeight: "bold",
              fontFamily: "Helvetica, Arial, sans-serif",
            }}
          >
            {stage.title}
          </div>
          <div
            style={{
              backgroundColor: `${stage.badgeColor}33`,
              border: `1px solid ${stage.badgeColor}`,
              color: stage.badgeColor,
              borderRadius: 20,
              padding: "4px 14px",
              fontSize: 14,
              marginLeft: 12,
              fontFamily: "Helvetica, Arial, sans-serif",
            }}
          >
            {stage.badge}
          </div>
        </div>

        {/* Page grid and metrics */}
        <div style={{ position: "relative", width: "100%", height: 1000 }}>
          {stage.pages.map((usedRows, i) => {
            const pageEnterProgress = Math.max(
              0,
              Math.min(
                1,
                spring({
                  frame: frame - stageStart - i * 4,
                  fps,
                  config: { damping: 200, stiffness: 100, mass: 1 },
                })
              )
            );

            return (
              <IndexPage
                key={i}
                pageLabel={`${usedRows}/8 rows`}
                usedRows={usedRows}
                totalRows={8}
                type={stage.types[i]}
                enterProgress={pageEnterProgress}
                x={startX + i * 258}
                y={startY}
              />
            );
          })}

          {/* Metrics row */}
          <div
            style={{
              position: "absolute",
              top: 600,
              left: "50%",
              transform: "translateX(-50%)",
              display: "flex",
              gap: 60,
            }}
          >
            <MetricCard
              label="Avg page fullness"
              value={stage.fullness}
              color={stage.metricColor}
              progress={stepProgress}
            />
            <MetricCard
              label="Wasted space"
              value={stage.waste}
              color={stage.metricColor}
              progress={stepProgress}
            />
            <MetricCard
              label="Extra pages read"
              value={stage.io}
              color={stage.metricColor}
              progress={stepProgress}
            />
          </div>
        </div>

        {/* Hint text */}
        {stages.map((_, i) => (
          <Sequence key={i} from={i * HOP_DURATION + 60}>
            {currentStageIndex === i && <HintText text={hints[i]} />}
          </Sequence>
        ))}
      </div>

      {/* Watermark */}
      <div
        style={{
          position: "absolute",
          bottom: 20,
          right: 20,
          fontSize: 20,
          color: "rgba(255,255,255,0.4)",
          fontFamily: "Helvetica, Arial, sans-serif",
        }}
      >
        Augusto Carissimo • linkedin.com/in/augustocarissimo
      </div>
    </AbsoluteFill>
  );
};
