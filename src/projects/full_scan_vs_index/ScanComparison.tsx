import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  spring,
  Sequence,
} from "remotion";
import { BTreeSearch } from "../shared/BTreeComponents";

const ROWS = [
  { id: 0, lastName: "Anderson", firstName: "Emma" },
  { id: 1, lastName: "Brown", firstName: "Lisa" },
  { id: 2, lastName: "Clark", firstName: "David" },
  { id: 3, lastName: "Davis", firstName: "Tom" },
  { id: 4, lastName: "Smith", firstName: "John" },
  { id: 5, lastName: "Garcia", firstName: "Maria" },
  { id: 6, lastName: "Johnson", firstName: "Mary" },
  { id: 7, lastName: "Lee", firstName: "Kevin" },
  { id: 8, lastName: "Martinez", firstName: "Carlos" },
  { id: 9, lastName: "Smith", firstName: "Alice" },
  { id: 10, lastName: "Miller", firstName: "James" },
  { id: 11, lastName: "Moore", firstName: "Susan" },
  { id: 12, lastName: "Taylor", firstName: "Bob" },
  { id: 13, lastName: "Williams", firstName: "Chris" },
  { id: 14, lastName: "Wilson", firstName: "Sara" },
  { id: 15, lastName: "Smith", firstName: "Mike" },
];

const ROW_HEIGHT = 34;
const ROW_DURATION = 7;
const TEXT_START = 174;

const TableRow: React.FC<{
  lastName: string;
  firstName: string;
  isMatch: boolean;
  highlightProgress: number;
}> = ({ lastName, firstName, isMatch, highlightProgress }) => {
  const bgColor = "#1a1a24";
  const textColor = "#ffffff";

  const highlightColor = "#f59e0b";
  const currentBg =
    highlightProgress > 0 && highlightProgress < 1
      ? highlightColor
      : isMatch && highlightProgress >= 1
        ? "#22c55e"
        : bgColor;

  return (
    <div
      style={{
        height: ROW_HEIGHT,
        backgroundColor: currentBg,
        border: "1px solid #2a2a3a",
        display: "flex",
        alignItems: "center",
        fontFamily: "Helvetica, Arial, sans-serif",
        fontSize: 16,
        color: textColor,
      }}
    >
      <div style={{ flex: 1, paddingLeft: 20 }}>{lastName}</div>
      <div style={{ flex: 1, paddingLeft: 20 }}>{firstName}</div>
    </div>
  );
};

const FullTableScan: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  let checksCompleted = 0;
  for (let i = 0; i < ROWS.length; i++) {
    const rowStartFrame = i * ROW_DURATION;
    const rowEndFrame = rowStartFrame + ROW_DURATION;
    if (frame >= rowEndFrame) {
      checksCompleted++ ;
    }
  }

  return (
    <div
      style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        padding: "25px 30px 60px 30px",
        gap: 15,
        overflow: "visible",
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
        Full table scan — O(n)
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 1, flex: 1 }}>
        <div
          style={{
            height: ROW_HEIGHT,
            backgroundColor: "#2a2a3a",
            border: "1px solid #2a2a3a",
            display: "flex",
            alignItems: "center",
            fontFamily: "Helvetica, Arial, sans-serif",
            fontSize: 16,
            color: "#ffffff",
            fontWeight: "bold",
          }}
        >
          <div style={{ flex: 1, paddingLeft: 20 }}>last_name</div>
          <div style={{ flex: 1, paddingLeft: 20 }}>first_name</div>
        </div>

        {ROWS.map((row, index) => {
          const rowStartFrame = index * ROW_DURATION;
          const rowEndFrame = rowStartFrame + ROW_DURATION;

          let highlightProgress = 0;
          if (frame >= rowStartFrame && frame < rowEndFrame) {
            highlightProgress = spring({
              frame: frame - rowStartFrame,
              fps,
              config: {
                damping: 200,
                stiffness: 100,
                mass: 1,
              },
            });
          } else if (frame >= rowEndFrame && row.lastName === "Smith") {
            highlightProgress = 1;
          }

          return (
            <TableRow
              key={row.id}
              lastName={row.lastName}
              firstName={row.firstName}
              isMatch={row.lastName === "Smith"}
              highlightProgress={highlightProgress}
            />
          );
        })}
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
        Rows checked: {checksCompleted}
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
      With 1,000,000 rows: 1,000,000 checks vs 20.
    </div>
  );
};

export const DatabaseScanComparison = () => {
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
        Database Index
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
        <FullTableScan />
        <BTreeSearch />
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
