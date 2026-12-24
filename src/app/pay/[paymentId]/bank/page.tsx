import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { BankSearch } from "@/components/BankSearch/BankSearch";
import { BankSearchLoading } from "@/components/BankSearch/BankSearchLoading";
import { walnutDeskLamp } from "@/config/products";
import { loadBanks } from "@/payments/chooseBank";
import { mode, paymentProvider } from "@/payments/currentProvider";
import { paymentStore } from "@/payments/currentStore";
import { BanksUnavailable } from "@/screens/ChooseBankScreen/BanksUnavailable";
import { ChooseBankScreen } from "@/screens/ChooseBankScreen/ChooseBankScreen";
import { stepTitle } from "../stepTitle";
import { saveBank } from "./actions";

export const generateMetadata = stepTitle("Choose your bank");

export default async function BankPage({ params }: PageProps<"/pay/[paymentId]/bank">) {
  const { paymentId } = await params;
  const payment = await paymentStore.get(paymentId);
  if (!payment) notFound();

  // The bank already has this payment, so show how it went instead.
  if (payment.status !== "created") redirect(`/pay/${payment.id}`);

  return (
    <ChooseBankScreen product={walnutDeskLamp} order={payment} mode={mode}>
      {/* Shows the page straight away, and the banks when they arrive. */}
      <Suspense fallback={<BankSearchLoading />}>
        <Banks paymentId={payment.id} />
      </Suspense>
    </ChooseBankScreen>
  );
}

async function Banks({ paymentId }: { paymentId: string }) {
  const banks = await loadBanks(paymentProvider);
  if (!banks) return <BanksUnavailable />;

  // bind fills in the payment ID, so the form only needs to send the bank.
  return <BankSearch banks={banks} onChoose={saveBank.bind(null, paymentId)} />;
}
