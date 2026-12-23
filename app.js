const STORAGE_KEY = "compras_pwa_items_v1";

let items = loadItems();

const form = document.getElementById("itemForm");
const editIdInput = document.getElementById("editId");
const nameInput = document.getElementById("itemName");
const priceInput = document.getElementById("itemPrice");
const qtyInput = document.getElementById("itemQty");
const formTitle = document.getElementById("formTitle");
const submitBtn = document.getElementById("submitBtn");
const cancelEditBtn = document.getElementById("cancelEditBtn");
const clearAllBtn = document.getElementById("clearAllBtn");
const itemList = document.getElementById("itemList");
const emptyState = document.getElementById("emptyState");
const totalDisplay = document.getElementById("totalDisplay");
const itemCount = document.getElementById("itemCount");
const unitCount = document.getElementById("unitCount");

function loadItems() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

function saveItems() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

function formatBRL(value) {
  return value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });
}

function parsePrice(raw) {
  const cleaned = raw.trim().replace(/\./g, "").replace(",", ".");
  const num = parseFloat(cleaned);
  return Number.isFinite(num) && num >= 0 ? num : NaN;
}

function resetForm() {
  editIdInput.value = "";
  form.reset();
  qtyInput.value = "1";
  formTitle.textContent = "Adicionar produto";
  submitBtn.textContent = "Adicionar";
  cancelEditBtn.classList.add("hidden");
  render();
}

function startEdit(id) {
  const item = items.find((i) => i.id === id);
  if (!item) return;

  editIdInput.value = item.id;
  nameInput.value = item.name === "Produto sem nome" ? "" : item.name;
  priceInput.value = item.price.toFixed(2).replace(".", ",");
  qtyInput.value = item.qty;

  formTitle.textContent = "Editando produto";
  submitBtn.textContent = "Salvar alteração";
  cancelEditBtn.classList.remove("hidden");

  render();
  priceInput.focus();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function deleteItem(id) {
  items = items.filter((i) => i.id !== id);
  if (editIdInput.value === id) {
    resetForm();
  }
  saveItems();
  render();
}

function render() {
  itemList.innerHTML = "";

  const total = items.reduce((acc, item) => acc + item.price * item.qty, 0);
  const totalUnits = items.reduce((acc, item) => acc + item.qty, 0);

  totalDisplay.textContent = formatBRL(total);
  itemCount.textContent = items.length === 1 ? "1 item" : `${items.length} itens`;
  unitCount.textContent = totalUnits === 1 ? "1 un. no carrinho" : `${totalUnits} un. no carrinho`;

  if (items.length === 0) {
    emptyState.classList.remove("hidden");
    return;
  }

  emptyState.classList.add("hidden");
  const currentEditId = editIdInput.value;

  items.forEach((item) => {
    const li = document.createElement("li");
    li.className = "item-card" + (item.id === currentEditId ? " editing" : "");

    const info = document.createElement("div");
    info.className = "item-info";

    const nameEl = document.createElement("span");
    nameEl.className = "item-name";
    nameEl.textContent = item.name;

    const detailEl = document.createElement("span");
    detailEl.className = "item-detail";
    detailEl.textContent = `${item.qty}x ${formatBRL(item.price)}`;

    info.appendChild(nameEl);
    info.appendChild(detailEl);

    const right = document.createElement("div");
    right.className = "item-right";

    const subtotalEl = document.createElement("span");
    subtotalEl.className = "item-subtotal";
    subtotalEl.textContent = formatBRL(item.price * item.qty);

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "icon-btn edit";
    editBtn.title = "Editar";
    editBtn.textContent = "✎";
    editBtn.addEventListener("click", () => startEdit(item.id));

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "icon-btn delete";
    delBtn.title = "Excluir";
    delBtn.textContent = "✕";
    delBtn.addEventListener("click", () => deleteItem(item.id));

    right.appendChild(subtotalEl);
    right.appendChild(editBtn);
    right.appendChild(delBtn);

    li.appendChild(info);
    li.appendChild(right);
    itemList.appendChild(li);
  });
}

form.addEventListener("submit", (e) => {
  e.preventDefault();

  const price = parsePrice(priceInput.value);
  const qty = parseInt(qtyInput.value, 10);
  const rawName = nameInput.value.trim();
  const name = rawName || `Item #${items.length + 1}`;

  if (Number.isNaN(price) || price <= 0) {
    priceInput.focus();
    return;
  }

  const validQty = Number.isInteger(qty) && qty >= 1 ? qty : 1;
  const editId = editIdInput.value;

  if (editId) {
    items = items.map((item) =>
      item.id === editId ? { ...item, name: rawName || item.name, price, qty: validQty } : item
    );
  } else {
    items.unshift({
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      name,
      price,
      qty: validQty
    });
  }

  saveItems();
  resetForm();
  priceInput.focus();
});

cancelEditBtn.addEventListener("click", resetForm);

clearAllBtn.addEventListener("click", () => {
  if (items.length === 0) return;
  if (confirm("Deseja limpar todos os itens da compra?")) {
    items = [];
    saveItems();
    resetForm();
  }
});

// Registro do Service Worker (PWA Offline)
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}

render();
