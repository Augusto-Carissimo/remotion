# Remotion Project Structure

This repository is organized to manage videos across multiple projects efficiently.

## Structure

```
src/
├── Root.tsx                          # Main entry - auto-imports all projects
├── projects/
│   ├── database/                     # Database-related videos
│   │   ├── index.ts                  # Exports compositions
│   │   └── ScanComparison.tsx        # Database index comparison video
│   │
│   └── index.ts                      # Exports all projects
│
├── components/                       # Shared reusable components (future)
│   ├── ui/                          # UI components
│   └── animations/                  # Reusable animations
│
└── utils/                           # Shared utilities (future)
```

## Adding a New Video

### 1. Add to Existing Project

Create a new composition file in the project folder:

**src/projects/database/NewVideo.tsx**:
```tsx
import { AbsoluteFill } from "remotion";

export const NewVideo = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      {/* Your video content */}
    </AbsoluteFill>
  );
};
```

Then export it from the project's `index.ts`:

**src/projects/database/index.ts**:
```tsx
import { DatabaseScanComparison } from "./ScanComparison";
import { NewVideo } from "./NewVideo";

export const databaseScanComparison = {
  id: "DatabaseScanComparison",
  component: DatabaseScanComparison,
  durationInFrames: 210,
  fps: 30,
  width: 1920,
  height: 1080,
};

export const newVideo = {
  id: "NewVideo",
  component: NewVideo,
  durationInFrames: 150,
  fps: 30,
  width: 1920,
  height: 1080,
};
```

✅ **No need to touch `Root.tsx`!**

### 2. Add a New Project

Create a new project folder:

```bash
mkdir -p src/projects/algorithms
```

Create your composition:

**src/projects/algorithms/Sorting.tsx**:
```tsx
import { AbsoluteFill } from "remotion";

export const Sorting = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      {/* Your sorting visualization */}
    </AbsoluteFill>
  );
};
```

Create the project's index:

**src/projects/algorithms/index.ts**:
```tsx
import { Sorting } from "./Sorting";

export const sorting = {
  id: "Sorting",
  component: Sorting,
  durationInFrames: 300,
  fps: 30,
  width: 1920,
  height: 1080,
};
```

Add to main projects index (one line only):

**src/projects/index.ts**:
```tsx
import * as database from "./database";
import * as algorithms from "./algorithms"; // Add this

export const projects = {
  database,
  algorithms, // Add this
};
```

## Remotion Studio

When you run `npm run dev`, all projects will appear in folders:

```
📁 database/
  ▶ DatabaseScanComparison
  ▶ NewVideo
📁 algorithms/
  ▶ Sorting
```

Click any composition to preview/edit it.

## Rendering a Video

```bash
# Render specific composition
npx remotion render DatabaseScanComparison out/database-scan.mp4

# List all available compositions
npx remotion compositions
```

## Best Practices

- **Reuse components**: Extract common UI elements to `src/components/`
- **Share utilities**: Put timing calculations, colors, etc. in `src/utils/`
- **Organize assets**: Keep project-specific assets in `public/[project-name]/`
- **Consistent naming**: Use PascalCase for components and composition IDs
