import Game from "@/components/Game";
import { panels } from "@/components/panels";

export default function Home() {
  return (
    <>
      {/* Without JavaScript the sections read as one plain page. */}
      <noscript>
        <style>{`
          .game { position: static; height: auto; overflow: visible; }
          .scene, .menu, .keys, .hud, .pad, .panel .btn { display: none; }
          .title { position: static; }
          .panel { display: block; position: static; margin: 24px auto; height: auto; }
          body { overflow: auto; }
        `}</style>
      </noscript>
      <Game panels={panels} />
    </>
  );
}
