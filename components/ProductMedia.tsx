import { CoffeeBottle } from "./CoffeeBottle";
import { fileUrl } from "@/lib/base-path";

export function ProductMedia({
  name,
  imageId,
  className = "",
  bottleClassName = "h-[78%]",
}: {
  name: string;
  imageId?: string | null;
  className?: string;
  bottleClassName?: string;
}) {
  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_30%_20%,#fdf8ef_0%,#eee0cc_55%,#e2d0b6_100%)] ${className}`}
    >
      <div
        aria-hidden="true"
        className="absolute -right-6 top-6 h-28 w-28 rounded-full border border-coffee/10"
      />
      <div
        aria-hidden="true"
        className="absolute -left-10 bottom-10 h-40 w-40 rounded-full bg-coffee/[0.04]"
      />
      {imageId ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={fileUrl(imageId)}
          alt={name}
          className="h-full w-full object-cover"
        />
      ) : (
        <div className={`relative flex ${bottleClassName} items-center justify-center py-4`}>
          <CoffeeBottle className="h-full w-auto drop-shadow-[0_18px_25px_rgba(75,50,35,0.25)]" />
        </div>
      )}
    </div>
  );
}
