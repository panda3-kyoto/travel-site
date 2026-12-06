type Props = {
  position?: "center" | "bottom";
  label?: string;
};

// 親要素に `group` クラスが必要。ホバー時に「View」をフェードイン表示する。
export default function ViewOverlay({ position = "center", label = "View" }: Props) {
  const placement =
    position === "bottom"
      ? "items-end justify-center pb-4"
      : "items-center justify-center";

  return (
    <div
      className={`pointer-events-none absolute inset-0 z-10 flex ${placement} opacity-0 transition-opacity duration-700 group-hover:opacity-100`}
    >
      <span className="text-[11px] uppercase tracking-[0.2em] text-white/90">
        {label}
      </span>
    </div>
  );
}
