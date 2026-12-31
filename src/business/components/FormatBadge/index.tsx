import { Badge } from "@/src/shared/components/Badge/index";

/** A file format. Quiet, so that only the plans are told apart by colour. */
function FormatBadge({ format }: { format: string }) {
  return (
    <Badge className="bg-muted text-foreground h-6 rounded-lg px-2 font-extrabold uppercase">
      {format}
    </Badge>
  );
}

export default FormatBadge;
