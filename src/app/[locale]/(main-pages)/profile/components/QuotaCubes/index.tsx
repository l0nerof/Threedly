import LimitCubes, { CubeSlot } from "@/src/business/components/LimitCubes";
import MotionButton from "@/src/business/components/MotionButton";

/** More would be a crowd: the numbers say it all then. */
const MAX_CUBES = 100;

type QuotaCubesProps = {
  limit: number;
  used: number;
};

/** The month's downloads as an array of cubes. The used ones are lit. */
function QuotaCubes({ limit, used }: QuotaCubesProps) {
  if (limit === 0 || limit > MAX_CUBES) {
    return null;
  }

  return (
    <LimitCubes className="bg-studio border-b xl:border-r xl:border-b-0">
      <MotionButton className="absolute top-3 right-3 z-10" />
      <CubeSlot
        count={limit}
        used={Math.min(used, limit)}
        className="h-64 sm:h-80"
      />
    </LimitCubes>
  );
}

export default QuotaCubes;
