const AppError = require("./AppError");

/** Devolve ao estoque os itens de um pedido cancelado, dentro da transação. */
async function restockItems(tx, items) {
  const quantities = new Map();
  for (const item of items) {
    if (!Number.isSafeInteger(item.quantity) || item.quantity <= 0)
      throw AppError.conflict(
        "Os itens do pedido precisam de conciliação antes do cancelamento.",
      );
    quantities.set(
      item.product_id,
      (quantities.get(item.product_id) || 0) + item.quantity,
    );
  }
  // Ordem fixa dos produtos: dois cancelamentos não se bloqueiam mutuamente.
  for (const [id, quantity] of [...quantities].sort(([a], [b]) =>
    a.localeCompare(b),
  )) {
    await tx.product.update({
      where: { id },
      data: { stock_quantity: { increment: quantity } },
    });
  }
}

module.exports = { restockItems };
