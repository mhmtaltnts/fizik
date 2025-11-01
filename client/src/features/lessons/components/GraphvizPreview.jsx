import React, { useEffect, useRef } from "react";
import { select } from "d3-selection";
import "d3-graphviz";

const GraphvizPreview = ({ dot }) => {
  const ref = useRef(null);

  useEffect(() => {
    if (ref.current && dot && typeof dot === "string") {
      try {
        // Önce içerik temizle
        select(ref.current).selectAll("*").remove();

        // DOT stringini render et
        select(ref.current).graphviz().renderDot(dot);
      } catch (err) {
        console.error("Graphviz render error:", err);
      }
    }
  }, [dot]);

  return (
    <div
      ref={ref}
      style={{ border: "1px solid #ddd", padding: "10px", borderRadius: "8px" }}
    >
      {!dot && <p style={{ color: "gray" }}>No DOT data to render</p>}
    </div>
  );
};

export default GraphvizPreview;
