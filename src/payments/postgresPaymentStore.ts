import type { Pool } from "pg";
import type { Payment } from "./payment";
import type { PaymentStore } from "./paymentStore";

// One row of the payments table. See database/schema.sql.
type Row = {
  id: string;
  product_id: string;
  amount_pence: number;
  payee: string;
  reference: string;
  idempotency_id: string;
  next_payment_id: string;
  bank_id: string | null;
  bank_name: string | null;
  status: Payment["status"];
  history: Payment["history"];
  demo_outcome: Payment["demoOutcome"];
  yapily_consent_id: string | null;
  sent_to_yapily: boolean;
  yapily_payment_id: string | null;
};

function toPayment(row: Row): Payment {
  return {
    id: row.id,
    productId: row.product_id,
    amountPence: row.amount_pence,
    payee: row.payee,
    reference: row.reference,
    idempotencyId: row.idempotency_id,
    nextPaymentId: row.next_payment_id,
    bank: row.bank_id && row.bank_name ? { id: row.bank_id, name: row.bank_name } : null,
    status: row.status,
    history: row.history,
    demoOutcome: row.demo_outcome,
    yapilyConsentId: row.yapily_consent_id,
    sentToYapily: row.sent_to_yapily,
    yapilyPaymentId: row.yapily_payment_id,
  };
}

// Keeps payments in PostgreSQL, so they survive a restart and every copy of the
// server sees the same ones.
//
// Values always go in as $1, $2 and so on, and never inside the SQL itself. That
// way nothing a visitor types can be run as SQL.
//
// Each change is one UPDATE. PostgreSQL makes two updates to the same row take
// turns, so nothing can slip in halfway through.
export function createPostgresPaymentStore(pool: Pool): PaymentStore {
  async function get(id: string): Promise<Payment | null> {
    const { rows } = await pool.query<Row>("select * from payments where id = $1", [id]);
    return rows[0] ? toPayment(rows[0]) : null;
  }

  // Runs an UPDATE that ends in "returning *", and gives the payment as it is now.
  async function change(sql: string, values: unknown[]): Promise<Payment> {
    const { rows } = await pool.query<Row>(sql, values);
    if (!rows[0]) throw new Error("Payment not found");
    return toPayment(rows[0]);
  }

  return {
    get,

    async getMany(ids) {
      const { rows } = await pool.query<Row>("select * from payments where id = any($1)", [ids]);
      return rows.map(toPayment);
    },

    async createOnce(payment) {
      await pool.query(
        `insert into payments (
           id, product_id, amount_pence, payee, reference, idempotency_id, next_payment_id,
           bank_id, bank_name, status, history, demo_outcome,
           yapily_consent_id, sent_to_yapily, yapily_payment_id
         )
         values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
         on conflict (id) do nothing`,
        [
          payment.id,
          payment.productId,
          payment.amountPence,
          payment.payee,
          payment.reference,
          payment.idempotencyId,
          payment.nextPaymentId,
          payment.bank?.id,
          payment.bank?.name,
          payment.status,
          JSON.stringify(payment.history),
          payment.demoOutcome,
          payment.yapilyConsentId,
          payment.sentToYapily,
          payment.yapilyPaymentId,
        ],
      );
      const saved = await get(payment.id);
      if (!saved) throw new Error("Payment not found");
      return saved;
    },

    async setBank(id, bank) {
      return change(
        "update payments set bank_id = $2, bank_name = $3 where id = $1 returning *",
        [id, bank.id, bank.name],
      );
    },

    async setStatus(id, status) {
      // Checking again and getting the same answer is not a change, so it does not
      // go in the history.
      return change(
        `update payments
         set status = $2,
             history = case when status = $2 then history else history || $3::jsonb end
         where id = $1
         returning *`,
        [id, status, JSON.stringify([{ status, at: new Date().toISOString() }])],
      );
    },

    async setDemoOutcome(id, outcome) {
      return change("update payments set demo_outcome = $2 where id = $1 returning *", [
        id,
        outcome,
      ]);
    },

    async setYapilyConsentId(id, consentId) {
      const { rows } = await pool.query<Row>(
        `update payments set yapily_consent_id = $2
         where id = $1 and not sent_to_yapily
         returning *`,
        [id, consentId],
      );
      if (rows[0]) return toPayment(rows[0]);
      throw new Error((await get(id)) ? "Payment already sent" : "Payment not found");
    },

    // If two requests arrive together, PostgreSQL makes the second one wait. By then
    // "not sent_to_yapily" is no longer true, so it changes nothing and gives false.
    async markAsSent(id) {
      const { rowCount } = await pool.query(
        `update payments
         set sent_to_yapily = true,
             status = 'checking',
             history = case when status = 'checking' then history else history || $2::jsonb end
         where id = $1 and not sent_to_yapily`,
        [id, JSON.stringify([{ status: "checking", at: new Date().toISOString() }])],
      );
      if (rowCount === 1) return true;
      if (!(await get(id))) throw new Error("Payment not found");
      return false;
    },

    async setYapilyPaymentId(id, yapilyPaymentId) {
      return change("update payments set yapily_payment_id = $2 where id = $1 returning *", [
        id,
        yapilyPaymentId,
      ]);
    },
  };
}
