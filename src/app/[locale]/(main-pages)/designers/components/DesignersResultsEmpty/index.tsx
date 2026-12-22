type DesignersResultsEmptyProps = {
  message: string;
};

function DesignersResultsEmpty({ message }: DesignersResultsEmptyProps) {
  return (
    <section
      aria-label="Designers"
      className="border-border/60 bg-surface/95 flex flex-col items-center justify-center gap-4 rounded-4xl border p-12 text-center shadow-md backdrop-blur-xl"
    >
      <p className="text-muted-foreground text-sm">{message}</p>
    </section>
  );
}

export default DesignersResultsEmpty;
