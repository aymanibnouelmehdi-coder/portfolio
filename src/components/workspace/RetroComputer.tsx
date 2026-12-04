import { computerAsset } from "./characters";
import { TerminalScreen } from "./TerminalScreen";
import { useWorkspace, workspaceStore } from "./workspaceStore";

/** Vintage terminal: the supplied render with a live HTML screen laid over the glass. */
export function RetroComputer({ animate }: { animate: boolean }) {
  const section = useWorkspace((s) => s.section);
  const ackTick = useWorkspace((s) => s.ackTick);
  const resting = useWorkspace((s) => s.resting);
  const { screen, src, width, height } = computerAsset;

  return (
    <div
      data-workspace-hover
      className="relative cursor-pointer"
      style={{ aspectRatio: `${width} / ${height}` }}
      onClick={() => workspaceStore.acknowledge()}
    >
      <img
        src={src}
        width={width}
        height={height}
        alt=""
        draggable={false}
        decoding="async"
        className="absolute inset-0 h-full w-full"
      />
      <div
        className="absolute"
        style={{
          left: `${screen.left}%`,
          top: `${screen.top}%`,
          width: `${screen.width}%`,
          height: `${screen.height}%`,
        }}
      >
        <TerminalScreen
          section={section}
          animate={animate}
          paused={resting}
          ackTick={ackTick}
          boot
        />
      </div>
    </div>
  );
}
