import { httpClient } from '../httpClient';
import type { Order } from './orderService';

export interface PaymentConfig {
  provider: 'SIMULATED' | 'MERCADO_PAGO';
  sandbox: boolean;
}

export interface PaymentState {
  order: Order;
  paymentStatus: string | null;
}

export interface OrderReceiptData {
  order: Order;
  payment: {
    provider: 'SIMULATED' | 'MERCADO_PAGO';
    transaction_id?: string;
    /** null quando o pagamento é simulado ou o Mercado Pago não respondeu. */
    details: {
      approved_at: string | null;
      method: string | null;
      type: string | null;
      installments: number | null;
      card_last_four: string | null;
    } | null;
  };
}

export const paymentService = {
  configuration: () => httpClient.get<PaymentConfig>('/orders/payment-config'),
  preference: (orderId: string) => httpClient.post<{ preferenceId: string; initPoint: string }>(
    `/orders/${encodeURIComponent(orderId)}/payment-preference`,
  ),
  status: (orderId: string) => httpClient.get<PaymentState>(
    `/orders/${encodeURIComponent(orderId)}/payment-status`,
  ),
  receipt: (orderId: string) => httpClient.get<OrderReceiptData>(
    `/orders/${encodeURIComponent(orderId)}/receipt`,
  ),
};

export function paymentConfirmed(status: string) {
  return ['PAGO', 'PREPARANDO', 'ENVIADO', 'CONCLUIDO'].includes(status);
}

export function paymentUrl(orderIds: string[]) {
  return `/checkout/payment?${new URLSearchParams({ orders: orderIds.join(',') })}`;
}
