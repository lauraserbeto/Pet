import { useState } from "react";
import { Download, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "../ui/button";
import type { Order } from "../../lib/services/orderService";
import { downloadOrderReceipt } from "../../lib/orderReceiptPdf";

/** Gera o PDF do comprovante e baixa no próprio clique. */
export function OrderReceipt({ order }: { order: Order }) {
  const [busy, setBusy] = useState(false);

  const download = async () => {
    setBusy(true);
    try {
      await downloadOrderReceipt(order);
    } catch {
      toast.error("Não foi possível gerar o comprovante. Tente novamente.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Button variant="outline" className="w-full gap-2" disabled={busy} onClick={() => void download()}>
      {busy ? (
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
      ) : (
        <Download className="h-4 w-4" aria-hidden="true" />
      )}
      {busy ? "Gerando comprovante..." : "Baixar comprovante"}
    </Button>
  );
}
