import {
  useCurrentFrame,
  useVideoConfig,
  spring,
} from "remotion";

export const HOP_DURATION = 24;
export const FREEZE_START = 3 * HOP_DURATION;

const BTreeNode: React.FC<{
  label: string;
  x: number;
  y: number;
  isVisited: boolean;
  isActive: boolean;
  isLeaf: boolean;
  isMatch: boolean;
  visitProgress: number;
}> = ({ label, x, y, isVisited, isActive, isLeaf, isMatch, visitProgress }) => {
  const pulseScale = isActive
    ? 1 + visitProgress * 0.2
    : isVisited
      ? 1
      : 1;

  const bgColor = isMatch
    ? "#22c55e"
    : isActive
      ? "#a855f7"
      : isVisited
        ? "#7c3aed"
        : "#2a2a3a";

  const boxShadow = isActive
    ? `0 0 ${20 + visitProgress * 10}px rgba(168, 85, 247, ${0.6 + visitProgress * 0.4})`
    : "none";

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%, -50%) scale(${pulseScale})`,
        backgroundColor: bgColor,
        border: "2px solid #a855f7",
        borderRadius: 8,
        padding: isLeaf ? "12px 20px" : "15px 25px",
        fontFamily: "Helvetica, Arial, sans-serif",
        fontSize: isLeaf ? 14 : 16,
        color: "#ffffff",
        fontWeight: "bold",
        boxShadow,
        minWidth: isLeaf ? 140 : 100,
        textAlign: "center",
      }}
    >
      {label}
    </div>
  );
};

export const BTreeSearch: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const hop1Start = 0;
  const hop2Start = HOP_DURATION;
  const hop3Start = HOP_DURATION * 2;

  let currentHop = 0;
  let hopProgress = 0;

  if (frame < hop2Start) {
    currentHop = 1;
    hopProgress = spring({
      frame: frame - hop1Start,
      fps,
      config: {
        damping: 200,
        stiffness: 100,
        mass: 1,
      },
    });
  } else if (frame < hop3Start) {
    currentHop = 2;
    hopProgress = spring({
      frame: frame - hop2Start,
      fps,
      config: {
        damping: 200,
        stiffness: 100,
        mass: 1,
      },
    });
  } else if (frame < FREEZE_START) {
    currentHop = 3;
    hopProgress = spring({
      frame: frame - hop3Start,
      fps,
      config: {
        damping: 200,
        stiffness: 100,
        mass: 1,
      },
    });
  } else {
    currentHop = 3;
    hopProgress = 1;
  }

  const nodesVisited = Math.min(currentHop, 3);

  const centerX = 450;
  const rootY = 100;
  const branch1Y = 280;
  const branch2Y = 480;
  const leafY = 680;

  const leftBranchX = centerX - 250;
  const rightBranchX = centerX + 250;

  const farLeft = centerX - 350;
  const midLeft = centerX - 150;
  const midRight = centerX + 150;
  const farRight = centerX + 350;

  const leafGap = 140;

  return (
    <div
      style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        padding: "25px 30px 60px 30px",
        borderLeft: "2px solid #2a2a3a",
        position: "relative",
      }}
    >
      <div
        style={{
          fontSize: 36,
          fontFamily: "Helvetica, Arial, sans-serif",
          color: "#a855f7",
          fontWeight: "bold",
          marginBottom: 10,
        }}
      >
        B-Tree index — O(log n)
      </div>

      <div
        style={{
          position: "relative",
          flex: 1,
          marginTop: 0,
        }}
      >
        <svg
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            pointerEvents: "none",
          }}
        >
          <line x1={centerX} y1={rootY} x2={leftBranchX} y2={branch1Y} stroke="#2a2a3a" strokeWidth="2" />
          <line x1={centerX} y1={rootY} x2={rightBranchX} y2={branch1Y}
            stroke={currentHop >= 2 ? "#a855f7" : "#2a2a3a"} strokeWidth="3" />

          <line x1={leftBranchX} y1={branch1Y} x2={farLeft} y2={branch2Y} stroke="#2a2a3a" strokeWidth="2" />
          <line x1={leftBranchX} y1={branch1Y} x2={midLeft} y2={branch2Y} stroke="#2a2a3a" strokeWidth="2" />

          <line x1={rightBranchX} y1={branch1Y} x2={midRight} y2={branch2Y} stroke="#2a2a3a" strokeWidth="2" />
          <line x1={rightBranchX} y1={branch1Y} x2={farRight} y2={branch2Y}
            stroke={currentHop >= 3 ? "#a855f7" : "#2a2a3a"} strokeWidth="3" />

          <line x1={farRight} y1={branch2Y} x2={farRight - leafGap} y2={leafY}
            stroke={currentHop >= 3 ? "#a855f7" : "#2a2a3a"} strokeWidth="2" />
          <line x1={farRight} y1={branch2Y} x2={farRight} y2={leafY}
            stroke={currentHop >= 3 ? "#a855f7" : "#2a2a3a"} strokeWidth="2" />
          <line x1={farRight} y1={branch2Y} x2={farRight + leafGap} y2={leafY}
            stroke={currentHop >= 3 ? "#a855f7" : "#2a2a3a"} strokeWidth="2" />
        </svg>

        <BTreeNode
          label="Martinez"
          x={centerX}
          y={rootY}
          isVisited={currentHop >= 1}
          isActive={currentHop === 1}
          isLeaf={false}
          isMatch={false}
          visitProgress={currentHop === 1 ? hopProgress : 0}
        />

        <BTreeNode
          label="Davis"
          x={leftBranchX}
          y={branch1Y}
          isVisited={false}
          isActive={false}
          isLeaf={false}
          isMatch={false}
          visitProgress={0}
        />
        <BTreeNode
          label="Taylor"
          x={rightBranchX}
          y={branch1Y}
          isVisited={currentHop >= 2}
          isActive={currentHop === 2}
          isLeaf={false}
          isMatch={false}
          visitProgress={currentHop === 2 ? hopProgress : 0}
        />

        <BTreeNode
          label="Brown"
          x={farLeft}
          y={branch2Y}
          isVisited={false}
          isActive={false}
          isLeaf={false}
          isMatch={false}
          visitProgress={0}
        />
        <BTreeNode
          label="Johnson"
          x={midLeft}
          y={branch2Y}
          isVisited={false}
          isActive={false}
          isLeaf={false}
          isMatch={false}
          visitProgress={0}
        />
        <BTreeNode
          label="Moore"
          x={midRight}
          y={branch2Y}
          isVisited={false}
          isActive={false}
          isLeaf={false}
          isMatch={false}
          visitProgress={0}
        />
        <BTreeNode
          label="Smith"
          x={farRight}
          y={branch2Y}
          isVisited={currentHop >= 3}
          isActive={currentHop === 3}
          isLeaf={false}
          isMatch={false}
          visitProgress={currentHop === 3 ? hopProgress : 0}
        />

        <BTreeNode
          label="Smith John"
          x={farRight - leafGap}
          y={leafY}
          isVisited={currentHop >= 3}
          isActive={false}
          isLeaf={true}
          isMatch={currentHop >= 3 && hopProgress >= 0.5}
          visitProgress={0}
        />
        <BTreeNode
          label="Smith Alice"
          x={farRight}
          y={leafY}
          isVisited={currentHop >= 3}
          isActive={false}
          isLeaf={true}
          isMatch={currentHop >= 3 && hopProgress >= 0.5}
          visitProgress={0}
        />
        <BTreeNode
          label="Smith Mike"
          x={farRight + leafGap}
          y={leafY}
          isVisited={currentHop >= 3}
          isActive={false}
          isLeaf={true}
          isMatch={currentHop >= 3 && hopProgress >= 0.5}
          visitProgress={0}
        />
      </div>

      <div
        style={{
          position: "relative",
          bottom: 20,
          left: 30,
          fontSize: 36,
          fontFamily: "Helvetica, Arial, sans-serif",
          color: "#a855f7",
        }}
      >
        Nodes visited: {nodesVisited}
      </div>
    </div>
  );
};
