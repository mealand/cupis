export default function Tag({ status, children }) {
  return (
    <span className={`tag tag-${status}`}>
      {children}
    </span>
  );
}
