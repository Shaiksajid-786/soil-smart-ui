import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";

// The deliverable is a standalone static frontend served from /app/index.html.
// The preview root simply forwards to it.
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "AI-Based Smart Irrigation Recommendation System" },
      {
        name: "description",
        content:
          "AI-powered irrigation recommendations from soil moisture, weather and soil type data.",
      },
      { property: "og:title", content: "AI-Based Smart Irrigation Recommendation System" },
      {
        property: "og:description",
        content:
          "AI-powered irrigation recommendations from soil moisture, weather and soil type data.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  useEffect(() => {
    window.location.replace("/app/index.html");
  }, []);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <p className="text-sm text-muted-foreground">Opening SmartIrrigate AI…</p>
    </div>
  );
}
