"use client";

import Image from "next/image";
import { useState } from "react";
import photo from "@/assets/luigi-photo.webp";
import pixel from "@/assets/luigi-pixel.png";

/** Pixel portrait that swaps to the real photo. */
export default function Portrait({ name }: { name: string }) {
  const [real, setReal] = useState(false);
  return (
    <div className="portrait">
      <div className="portrait-frame">
        <Image src={photo} alt={`Photo of ${name}`} sizes="220px" aria-hidden={!real} />
        <Image
          src={pixel}
          alt={`Pixel art portrait of ${name}`}
          unoptimized
          className="pixel-face"
          data-hidden={real}
          aria-hidden={real}
        />
      </div>
      <button type="button" className="btn" onClick={() => setReal(!real)}>
        {real ? "Show pixels" : "Show photo"}
      </button>
    </div>
  );
}
