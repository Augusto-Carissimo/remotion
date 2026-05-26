import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  spring,
  Sequence,
} from "remotion";
import { BTreeSearch, HOP_DURATION, FREEZE_START } from "../shared/BTreeComponents";

const TEXT_START = 50;

const HashBucket: React.FC<{
  bucketNumber: number;
  isActive: boolean;
  showChain: boolean;
  highlightProgress: number;
  x: number;
  y: number;
}> = ({ bucketNumber, isActive, showChain, highlightProgress, x, y }) => {
  const bgColor = isActive ? "#f59e0b" : "#2a2a3a";
  const pulseScale = isActive ? 1 + highlightProgress * 0.1 : 1;
  const boxShadow = isActive
    ? `0 0 ${20 + highlightProgress * 10}px rgba(245, 158, 11, ${0.6 + highlightProgress * 0.4})`
    : "none";

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%, -50%) scale(${pulseScale})`,
      }}
    >
      <div
        style={{
          backgroundColor: bgColor,
          border: "2px solid #f59e0b",
          borderRadius: 8,
          padding: "15px 25px",
          fontFamily: "Helvetica, Arial, sans-serif",
          fontSize: 16,
          color: "#ffffff",
          fontWeight: "bold",
          boxShadow,
          minWidth: 180,
          textAlign: "center",
        }}
      >
        Bucket {bucketNumber}
      </div>

      {showChain && (
        <div
          style={{
            marginTop: 20,
            display: "flex",
            flexDirection: "column",
            gap: 8,
          }}
        >
          <div
            style={{
              backgroundColor: "#22c55e",
              border: "2px solid #22c55e",
              borderRadius: 6,
              padding: "10px 15px",
              fontFamily: "Helvetica, Arial, sans-serif",
              fontSize: 13,
              color: "#ffffff",
              textAlign: "left",
            }}
          >
            1759165525 → Smith John
          </div>
          <div
            style={{
              backgroundColor: "#2a2a3a",
              border: "1px solid #3a3a4a",
              borderRadius: 6,
              padding: "10px 15px",
              fontFamily: "Helvetica, Arial, sans-serif",
              fontSize: 13,
              color: "#ffffff",
              textAlign: "left",
            }}
          >
            1367119017 → Brown Lisa
          </div>
        </div>
      )}
    </div>
  );
};

const HashIndex: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const step1Start = 0;
  const step2Start = HOP_DURATION;
  const step3Start = HOP_DURATION * 2;

  let currentStep = 0;
  let stepProgress = 0;

  if (frame < step2Start) {
    currentStep = 1;
    stepProgress = spring({
      frame: frame - step1Start,
      fps,
      config: {
        damping: 200,
        stiffness: 100,
        mass: 1,
      },
    });
  } else if (frame < step3Start) {
    currentStep = 2;
    stepProgress = spring({
      frame: frame - step2Start,
      fps,
      config: {
        damping: 200,
        stiffness: 100,
        mass: 1,
      },
    });
  } else if (frame < FREEZE_START) {
    currentStep = 3;
    stepProgress = spring({
      frame: frame - step3Start,
      fps,
      config: {
        damping: 200,
        stiffness: 100,
        mass: 1,
      },
    });
  } else {
    currentStep = 3;
    stepProgress = 1;
  }

  const stepsCompleted = Math.min(currentStep, 3);

  const leftColX = 200;
  const rightColX = 650;
  const hashFuncY = 150;
  const hashIndexY = 280;
  const bucket0Y = 120;
  const bucketSpacing = 100;

  return (
    <div
      style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        padding: "25px 30px 60px 30px",
        position: "relative",
      }}
    >
      <div
        style={{
          fontSize: 36,
          fontFamily: "Helvetica, Arial, sans-serif",
          color: "#f59e0b",
          fontWeight: "bold",
          marginBottom: 10,
        }}
      >
        Hash index — O(1)
      </div>

      <div
        style={{
          position: "relative",
          flex: 1,
          marginTop: 20,
        }}
      >
        {currentStep >= 1 && (
          <div
            style={{
              position: "absolute",
              left: leftColX,
              top: hashFuncY,
              transform: "translateX(-50%)",
              backgroundColor: currentStep === 1 ? "#f59e0b" : "#3a3a4a",
              border: `2px solid ${currentStep === 1 ? "#f59e0b" : "#4a4a5a"}`,
              borderRadius: 8,
              padding: "15px 25px",
              fontFamily: "Helvetica, Arial, sans-serif",
              fontSize: 18,
              color: "#ffffff",
              fontWeight: "bold",
              boxShadow: currentStep === 1
                ? `0 0 ${20 + stepProgress * 10}px rgba(245, 158, 11, ${0.6 + stepProgress * 0.4})`
                : "none",
              opacity: currentStep === 1 ? stepProgress : 1,
              whiteSpace: "nowrap",
            }}
          >
            hash('Smith') = 1759165525
          </div>
        )}

        {currentStep >= 2 && (
          <div
            style={{
              position: "absolute",
              left: leftColX,
              top: hashIndexY,
              transform: "translateX(-50%)",
              backgroundColor: currentStep === 2 ? "#f59e0b" : "#3a3a4a",
              border: `2px solid ${currentStep === 2 ? "#f59e0b" : "#4a4a5a"}`,
              borderRadius: 8,
              padding: "15px 25px",
              fontFamily: "Helvetica, Arial, sans-serif",
              fontSize: 18,
              color: "#ffffff",
              fontWeight: "bold",
              boxShadow: currentStep === 2
                ? `0 0 ${20 + stepProgress * 10}px rgba(245, 158, 11, ${0.6 + stepProgress * 0.4})`
                : "none",
              opacity: currentStep === 2 ? stepProgress : 1,
              whiteSpace: "nowrap",
            }}
          >
            1759165525 % 4 = 1
          </div>
        )}

        {[0, 1, 2, 3].map((bucketNum) => (
          <HashBucket
            key={bucketNum}
            bucketNumber={bucketNum}
            isActive={currentStep === 3 && bucketNum === 1}
            showChain={currentStep === 3 && bucketNum === 1 && stepProgress > 0.3}
            highlightProgress={currentStep === 3 && bucketNum === 1 ? stepProgress : 0}
            x={rightColX}
            y={bucket0Y + bucketNum * bucketSpacing}
          />
        ))}

        {currentStep === 3 && stepProgress > 0 && (
          <svg
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: "100%",
              height: "100%",
              pointerEvents: "none",
              opacity: stepProgress,
            }}
          >
            <defs>
              <marker
                id="arrowhead"
                markerWidth="10"
                markerHeight="10"
                refX="9"
                refY="3"
                orient="auto"
              >
                <polygon points="0 0, 10 3, 0 6" fill="#f59e0b" />
              </marker>
            </defs>
            <line
              x1={leftColX + 180}
              y1={hashIndexY}
              x2={rightColX - 80}
              y2={bucket0Y + bucketSpacing}
              stroke="#f59e0b"
              strokeWidth="3"
              markerEnd="url(#arrowhead)"
            />
          </svg>
        )}


      </div>

      <div
        style={{
          position: "relative",
          bottom: 20,
          left: 30,
          fontSize: 36,
          fontFamily: "Helvetica, Arial, sans-serif",
          color: "#f59e0b",
        }}
      >
      </div>
    </div>
  );
};

const FinalText: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const opacity = spring({
    frame: frame,
    fps,
    from: 0,
    to: 1,
    config: {
      damping: 200,
      stiffness: 100,
      mass: 1,
    },
  });

  return (
    <div
      style={{
        position: "absolute",
        bottom: 60,
        left: 0,
        right: 0,
        textAlign: "center",
        fontSize: 22,
        fontFamily: "Helvetica, Arial, sans-serif",
        color: "#ffffff",
        opacity,
      }}
    >
      With 1,000,000 rows: B-Tree visits 20 nodes. Hash index visits 1 bucket.
    </div>
  );
};

export const HashIndexComparison = () => {
  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#1A1A1F",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <div
        style={{
          textAlign: "center",
          padding: "30px 0 0 0",
          fontSize: 48,
          fontFamily: "Helvetica, Arial, sans-serif",
          color: "#ffffff",
          fontWeight: "bold",
        }}
      >
        B-Tree index vs Hash index
      </div>
      <div
        style={{
          textAlign: "center",
          padding: "12px 0 20px 0",
          fontSize: 22,
          fontFamily: "Helvetica, Arial, sans-serif",
          color: "rgba(255,255,255,0.6)",
          letterSpacing: "0.3px",
        }}
      >
        SELECT * FROM Users WHERE last_name = 'Smith';
      </div>

      <div style={{ display: "flex", flex: 1 }}>
        <BTreeSearch />
        <HashIndex />
      </div>

      <Sequence from={TEXT_START}>
        <FinalText />
      </Sequence>

      <div style={{
        position: 'absolute',
        bottom: 20,
        right: 20,
        fontSize: 20,
        fontFamily: 'Helvetica, Arial, sans-serif',
        color: 'rgba(255,255,255,0.4)',
        letterSpacing: '0.5px',
      }}>
        Augusto Carissimo • linkedin.com/in/augustocarissimo
      </div>
    </AbsoluteFill>
  );
};
