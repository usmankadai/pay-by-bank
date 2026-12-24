import Image from "next/image";
import type { Product } from "@/config/products";
import styles from "./LampPhoto.module.scss";

type LampPhotoProps = {
  images: Product["images"];
  light: "on" | "dim" | "off";
  // Use "" where the words on the page already say everything the lamp shows.
  alt: string;
  // How wide the photo is on the page, so the browser downloads the right size.
  sizes: string;
};

// The three photos sit on top of each other, with "off" at the bottom. Fading the
// other two in and out is what makes the lamp look as if it is being turned up or down.
const layers = ["off", "dim", "on"] as const;

export function LampPhoto({ images, light, alt, sizes }: LampPhotoProps) {
  return (
    <div className={styles.photo}>
      {layers.map((layer) => (
        <Image
          key={layer}
          src={images[layer]}
          // Only describe the photo you can see, so it is not read out three times.
          alt={layer === light ? alt : ""}
          fill
          sizes={sizes}
          // Load all three now, so the next one is ready when the light changes.
          loading="eager"
          fetchPriority={layer === light ? "high" : "auto"}
          className={`${styles.layer} ${layer === light || layer === "off" ? "" : styles.hidden}`}
        />
      ))}
    </div>
  );
}
