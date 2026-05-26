import "./index.css";
import { Composition, Folder } from "remotion";
import { projects } from "./projects";

interface CompositionConfig {
  id: string;
  component: React.ComponentType;
  durationInFrames: number;
  fps: number;
  width: number;
  height: number;
}

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {Object.entries(projects).map(([projectName, compositions]) => (
        <Folder key={projectName} name={projectName}>
          {Object.values(compositions).map((comp) => (
            <Composition key={comp.id} {...(comp as CompositionConfig)} />
          ))}
        </Folder>
      ))}
    </>
  );
};
