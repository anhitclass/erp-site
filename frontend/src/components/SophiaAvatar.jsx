// Sophia's portrait in a circle. To use another picture, replace public/assets/sophia.webp
// (square, transparent background, head near the top).
export default function SophiaAvatar({ size = 40 }) {
  return (
    <span className="sophia" style={{ width: size, height: size }} aria-hidden="true">
      <img src="/assets/sophia.webp" alt="" width="690" height="690" />
    </span>
  );
}
