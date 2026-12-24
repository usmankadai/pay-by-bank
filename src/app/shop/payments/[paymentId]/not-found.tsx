import { mode } from "@/payments/currentProvider";
import { ShopPaymentNotFound } from "@/screens/ShopPaymentScreen/ShopPaymentNotFound";

export default function NotFound() {
  return <ShopPaymentNotFound mode={mode} />;
}
