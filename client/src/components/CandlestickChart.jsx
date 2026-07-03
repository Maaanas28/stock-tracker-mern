import { useEffect, useRef } from "react";
import { createChart, ColorType, CandlestickSeries } from "lightweight-charts";

export default function CandlestickChart({ data }) {
  const containerRef = useRef();

  useEffect(() => {
    if (!data || !data.length) return;

    const chart = createChart(containerRef.current, {
      layout: {
        background: { type: ColorType.Solid, color: "#0E0E10" },
        textColor: "#8B92A8",
      },
      grid: {
        vertLines: { color: "#2A2E3A" },
        horzLines: { color: "#2A2E3A" },
      },
      width: containerRef.current.clientWidth,
      height: 350,
    });

    const candleSeries = chart.addSeries(CandlestickSeries, {
      upColor: "#00C853",
      downColor: "#FF5252",
      borderUpColor: "#00C853",
      borderDownColor: "#FF5252",
      wickUpColor: "#00C853",
      wickDownColor: "#FF5252",
    });

    // Make sure data is sorted ascending by time
    const sortedData = [...data].sort((a, b) => new Date(a.time) - new Date(b.time));
    candleSeries.setData(sortedData);
    chart.timeScale().fitContent();

    const handleResize = () => chart.applyOptions({ width: containerRef.current.clientWidth });
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      chart.remove();
    };
  }, [data]);

  return <div ref={containerRef} style={{ width: "100%", height: "350px" }} />;
}
