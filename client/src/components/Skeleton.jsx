export const SkeletonLine = ({ width = "100%", height = "1rem", style = {} }) => (
  <span
    className="skeleton"
    style={{ width, height, display: "block", borderRadius: "6px", ...style }}
  />
);

export const SkeletonCard = ({ rows = 3 }) => (
  <div className="skeleton-card">
    {Array.from({ length: rows }).map((_, i) => (
      <SkeletonLine key={i} width={i === 0 ? "45%" : i % 2 === 0 ? "70%" : "90%"} height={i === 0 ? "0.8rem" : "1rem"} />
    ))}
  </div>
);

export const SkeletonStatGrid = ({ count = 4 }) => (
  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: "1rem", marginBottom: "2rem" }}>
    {Array.from({ length: count }).map((_, i) => (
      <div key={i} className="stat-card" style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
        <SkeletonLine width="55%" height="0.7rem" />
        <SkeletonLine width="75%" height="1.6rem" />
        <SkeletonLine width="45%" height="0.65rem" />
      </div>
    ))}
  </div>
);

export const SkeletonTableRows = ({ rows = 6, cols = 5 }) => (
  <div>
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} className="skeleton-table-row" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}>
        {Array.from({ length: cols }).map((_, j) => (
          <SkeletonLine key={j} width={j === 0 ? "60%" : "80%"} height="0.85rem" />
        ))}
      </div>
    ))}
  </div>
);

export const SkeletonChart = ({ height = 280 }) => (
  <div style={{ padding: "1rem" }}>
    <SkeletonLine width="100%" height={`${height}px`} style={{ borderRadius: "10px" }} />
  </div>
);
