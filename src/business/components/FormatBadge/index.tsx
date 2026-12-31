/** A file format. Quiet, so that only the plans are told apart by colour. */
function FormatBadge({ format }: { format: string }) {
  return (
    <span className="text-muted-foreground font-mono text-xs font-medium uppercase">
      {format}
    </span>
  );
}

export default FormatBadge;
