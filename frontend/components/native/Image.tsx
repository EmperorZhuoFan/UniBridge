import { Image as RNImage, type ImageProps as RNImageProps, type ImageSourcePropType } from "react-native";
import { parseClasses } from "./tw";

export type ImageProps = Omit<RNImageProps, "source"> & {
  className?: string;
  source: ImageSourcePropType | string;
};

export function Image({ className, source, ...rest }: ImageProps) {
  const parsed = parseClasses(className, "image");
  const src = typeof source === "string" ? { uri: source } : source;
  return (
    <RNImage
      resizeMode={parsed.resize ?? "cover"}
      {...rest}
      source={src}
      className={parsed.className}
    />
  );
}
