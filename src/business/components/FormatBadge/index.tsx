import { Badge } from "@/src/shared/components/Badge/index";

/** A file format. Quiet, so that only the plans are told apart by colour. */
function FormatBadge({ format }: { format: string }) {
  return (
    <Badge className="text-muted-foreground border-border bg-transparent px-1.5 font-mono uppercase">
      {format}
    </Badge>
  );
}

export default FormatBadge;
