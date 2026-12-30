export function Meter({
  value,
  total,
  good = false,
}: {
  value: number;
  total: number;
  good?: boolean;
}) {
  return (
    <span className={"pf-track" + (good ? " pf-green" : "")} aria-hidden="true">
      <span style={{ width: Math.min(100, (100 * value) / total) + "%" }} />
    </span>
  );
}
