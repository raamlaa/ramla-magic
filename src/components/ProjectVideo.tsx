"use client";

import { useState } from "react";
import { Icon, Text } from "@once-ui-system/core";

interface ProjectVideoProps {
  /** A local file (/videos/demo.mp4), a direct video URL, or a YouTube link. */
  src: string;
  /** Poster image shown before playback. YouTube posters are fetched automatically. */
  poster?: string;
  /** Accessible title, e.g. "EveryAnswer demo". */
  title: string;
  /** Optional WebVTT captions file. */
  captions?: string;
}

function youTubeId(url: string) {
  const match = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/,
  );
  return match?.[1];
}

/**
 * Video that costs nothing until someone asks for it:
 * YouTube loads its iframe on click, files use preload="none". No autoplay.
 */
export function ProjectVideo({ src, poster, title, captions }: ProjectVideoProps) {
  const [playing, setPlaying] = useState(false);
  const ytId = youTubeId(src);

  const frame: React.CSSProperties = {
    position: "relative",
    width: "100%",
    aspectRatio: "16 / 9",
    borderRadius: "var(--radius-l)",
    overflow: "hidden",
    border: "1px solid var(--neutral-alpha-medium)",
    background: "var(--neutral-alpha-weak)",
  };

  if (ytId) {
    const thumb = poster || `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`;
    return (
      <div style={frame}>
        {playing ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${ytId}?autoplay=1&rel=0`}
            title={title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            style={{ position: "absolute", inset: 0, width: "100%", height: "100%", border: 0 }}
          />
        ) : (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            aria-label={`Play video: ${title}`}
            className="project-video__poster"
            style={{ backgroundImage: `url(${thumb})` }}
          >
            <span className="project-video__play">
              <Icon name="play" size="m" />
              <Text variant="label-strong-s">Play</Text>
            </span>
          </button>
        )}
      </div>
    );
  }

  return (
    <div style={frame}>
      {/* biome-ignore lint/a11y/useMediaCaption: captions are added when a track is provided */}
      <video
        controls
        playsInline
        preload={poster ? "none" : "metadata"}
        poster={poster}
        aria-label={title}
        style={{ width: "100%", height: "100%", objectFit: "contain", background: "#000" }}
      >
        <source src={src} />
        {captions && <track kind="captions" src={captions} srcLang="en" label="English" default />}
        <a href={src}>Watch the video</a>
      </video>
    </div>
  );
}
