import { LampPhoto } from "@/components/LampPhoto/LampPhoto";
import type { Product } from "@/config/products";
import { shop } from "@/config/shop";
import { formatPence } from "@/payments/money";
import styles from "./OrderPhoto.module.scss";

export type Order = {
  reference: string;
  amountPence: number;
};

type OrderPhotoProps = {
  product: Product;
  light: "on" | "dim" | "off";
  // Left out on the product page, because there is no order yet.
  order?: Order;
  // Leaves out the words on a phone, where the result page says them itself.
  photoOnly?: boolean;
};

// The lamp with the shop's name on it. Beside the current step on a laptop, and
// above it on a phone.
export function OrderPhoto({ product, light, order, photoOnly = false }: OrderPhotoProps) {
  return (
    <header
      className={`${styles.photo} ${order ? styles.withOrder : ""} ${photoOnly ? styles.photoOnly : ""}`}
    >
      <div className={styles.lamp}>
        <LampPhoto
          images={product.images}
          light={light}
          // Once there is an order, the words beside the photo say it all.
          alt={order ? "" : product.imageAlt}
          sizes="(min-width: 48rem) 51vw, 100vw"
        />
      </div>

      <div className={styles.row}>
        <span className={styles.shop}>{shop.name}</span>
        {order && <span>Order {order.reference}</span>}
      </div>

      {order && (
        <div className={`${styles.row} ${styles.details}`}>
          <span className={styles.amount}>{formatPence(order.amountPence)}</span>
          <span className={styles.product}>
            {product.name}
            <span className={styles.delivery}>{shop.delivery}</span>
          </span>
        </div>
      )}
    </header>
  );
}
