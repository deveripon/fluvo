import { forwardRef, type CSSProperties, type ImgHTMLAttributes } from "react";
import { omit } from "./omit";

type StaticImage = { src: string; width?: number; height?: number };

export interface ImageProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "width" | "height" | "loading"> {
  src: string | StaticImage;
  alt: string;
  width?: number | string;
  height?: number | string;
  fill?: boolean;
  sizes?: string;
  priority?: boolean;
  quality?: number;
  unoptimized?: boolean;
  placeholder?: string;
  blurDataURL?: string;
  loading?: "eager" | "lazy";
}

/** next/image for the static build: a plain <img> with the same layout behaviour. */
const Image = forwardRef<HTMLImageElement, ImageProps>(function Image(props, ref) {
  const { src, alt, width, height, fill, sizes, priority, loading, style, ...rest } = omit(props, ["quality", "unoptimized", "placeholder", "blurDataURL"]);
  const url = typeof src === "string" ? src : src.src;
  const fillStyle: CSSProperties = fill ? { position: "absolute", inset: 0, width: "100%", height: "100%" } : {};
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={ref}
      src={url}
      alt={alt}
      width={fill ? undefined : width}
      height={fill ? undefined : height}
      sizes={sizes}
      loading={priority ? "eager" : (loading ?? "lazy")}
      decoding="async"
      {...(priority ? { fetchPriority: "high" as const } : {})}
      style={{ ...fillStyle, ...style }}
      {...rest}
    />
  );
});

export default Image;
