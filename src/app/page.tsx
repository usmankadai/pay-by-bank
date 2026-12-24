import { randomUUID } from "node:crypto";
import { connection } from "next/server";
import { walnutDeskLamp } from "@/config/products";
import { ProductScreen } from "@/screens/ProductScreen/ProductScreen";
import { payByBank } from "./actions";

export default async function ProductPage() {
  // Build this page again for every visit. Otherwise every visitor would be given
  // the same payment ID.
  await connection();

  return <ProductScreen product={walnutDeskLamp} paymentId={randomUUID()} onPay={payByBank} />;
}
