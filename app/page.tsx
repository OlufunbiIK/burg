import Script from "next/script";
import { markup } from "./markup";

const LIBS = ["gsap", "ScrollTrigger", "Draggable", "InertiaPlugin", "SplitText", "DrawSVGPlugin"];

export default function Page() {
  return (
    <>
      <div style={{ display: "contents" }} dangerouslySetInnerHTML={{ __html: markup }} />
      {LIBS.map((l) => (
        <Script key={l} src={`/js/${l}.min.js`} strategy="beforeInteractive" />
      ))}
      <Script src="/js/motion.js" strategy="beforeInteractive" />
      <Script src="/invite.js" strategy="afterInteractive" />
    </>
  );
}
