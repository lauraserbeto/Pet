import logoUrl from "../assets/pet+/logo-horizontal.png";
import {
  formatBRL,
  formatShippingAddress,
  type Order,
} from "./services/orderService";
import { paymentService } from "./services/paymentService";
import { dateTime, paymentRows, type Payment } from "./paymentDetails";

/** A fonte padrão do PDF só tem os caracteres do português; o resto sairia como símbolo. */
const safe = (text: string) =>
  text
    .replace(/[–—]/g, "-")
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/[^\u0020-\u00ff]/g, "")
    .trim();

/** O espaço fixo do formato pt-BR desalinha a coluna no PDF. */
const money = (value: number | string) => formatBRL(value).replace(/\u00a0/g, " ");

/** Logo reduzida: o original tem 2172 px e deixaria o arquivo pesado. */
async function loadLogo(): Promise<string | null> {
  try {
    const image = new Image();
    image.src = logoUrl;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = 600;
    canvas.height = 200;
    canvas.getContext("2d")!.drawImage(image, 0, 0, 600, 200);
    return canvas.toDataURL("image/png");
  } catch {
    return null;
  }
}

export async function createReceiptPdf(order: Order, payment?: Payment, logo?: string | null) {
  // Carregada só no clique, para não pesar em Meus Pedidos.
  const [{ jsPDF }, { default: autoTable }] = await Promise.all([
    import("jspdf"),
    import("jspdf-autotable"),
  ]);
  const doc = new jsPDF({ compress: true });
  const left = 20;
  const right = 190;
  const number = order.id.slice(0, 8).toUpperCase();

  if (logo) doc.addImage(logo, "PNG", left, 12, 48, 16);
  doc.setTextColor(15, 23, 42);
  doc.setFont("helvetica", "bold").setFontSize(16);
  doc.text("Comprovante do pedido", right, 19, { align: "right" });
  doc.setFont("helvetica", "normal").setFontSize(11).setTextColor(71, 85, 105);
  doc.text(`#${number}`, right, 26, { align: "right" });
  doc.setDrawColor(226, 232, 240).line(left, 33, right, 33);

  let y = 37;
  const section = (title: string, rows: [string, string][]) => {
    autoTable(doc, {
      startY: y,
      margin: { left, right: left },
      theme: "plain",
      head: [[{ content: title, colSpan: 2 }]],
      body: rows.map(([label, value]) => [label, safe(value)]),
      showHead: "firstPage",
      styles: { fontSize: 10, cellPadding: { top: 1.5, bottom: 1.5, left: 0, right: 0 }, textColor: [15, 23, 42] },
      headStyles: { fontSize: 12, textColor: [179, 86, 2] },
      columnStyles: { 0: { cellWidth: 55, textColor: [71, 85, 105] } },
    });
    y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 6;
  };

  const address = formatShippingAddress(order.shipping_address);
  const orderRows: [string, string][] = [
    ["Loja", order.provider?.business_name || "Pet+ Shopping"],
    ["Pedido feito em", dateTime(order.created_at)],
  ];
  if (order.customer?.full_name) orderRows.splice(1, 0, ["Cliente", order.customer.full_name]);
  if (address) orderRows.push(["Entrega", address.join(", ")]);
  section("Pedido", orderRows);

  autoTable(doc, {
    startY: y,
    margin: { left, right: left },
    theme: "plain",
    head: [["Item", "Qtd.", "Valor unitário", "Total"]],
    body: order.items.map((item) => [
      safe(item.product?.name || "Produto"),
      String(item.quantity),
      money(item.unit_price),
      money(item.line_total),
    ]),
    foot: [["Total pago", "", "", money(order.total_price)]],
    showFoot: "lastPage",
    styles: { fontSize: 10, cellPadding: 3, textColor: [15, 23, 42], lineColor: [226, 232, 240] },
    headStyles: { fillColor: [255, 248, 235], textColor: [143, 65, 7] },
    bodyStyles: { lineWidth: { bottom: 0.2 } },
    footStyles: { fontSize: 13, cellPadding: { top: 4, bottom: 4, left: 3, right: 3 } },
    columnStyles: {
      1: { halign: "right", cellWidth: 16 },
      2: { halign: "right", cellWidth: 32 },
      3: { halign: "right", cellWidth: 36 },
    },
    didParseCell: ({ section: part, column, cell }) => {
      if (part !== "body" && column.index > 0) cell.styles.halign = "right";
    },
  });
  y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 8;

  section("Pagamento", paymentRows(payment));

  if (y > 280) {
    doc.addPage();
    y = 20;
  }
  doc.setFont("helvetica", "normal").setFontSize(9).setTextColor(71, 85, 105);
  doc.text("Ambiente de teste, sem cobrança real. Este comprovante não é documento fiscal.", left, y + 4);

  return { doc, fileName: `comprovante-petplus-${number}.pdf` };
}

export async function downloadOrderReceipt(order: Order) {
  // Sem resposta da API, o comprovante sai com os dados do pedido já na tela.
  const [receipt, logo] = await Promise.all([
    paymentService.receipt(order.id).catch(() => null),
    loadLogo(),
  ]);
  const { doc, fileName } = await createReceiptPdf(receipt?.order ?? order, receipt?.payment, logo);
  doc.save(fileName);
}
