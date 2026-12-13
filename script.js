// Sample prices in Egyptian pounds per kilogram. Edit them here.
const products = [
  { id: "whole", name: "فراخ كاملة", price: 110 },
  { id: "fillet", name: "بانيه", price: 250 },
  { id: "thigh", name: "أوراك", price: 105 },
  { id: "drum", name: "دبابيس", price: 115 }
];

const number = new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 2 });
const money = value => number.format(value) + " جنيه";
const weight = quarters => number.format(quarters / 4) + " كيلو";
const order = new Map(); // All quantities are counted in quarter-kilogram units.
const byId = id => document.getElementById(id);
let statusTimer;

function announce(message) {
  byId("status").textContent = message;
  clearTimeout(statusTimer);
  statusTimer = setTimeout(() => { byId("status").textContent = ""; }, 3000);
}

function renderProducts() {
  byId("cards").innerHTML = products.map(({ id, name, price }) => {
    const options = [1, 2, 3, 4, 6, 8, 12, 16, 20].map(q =>
      `<option value="${q}" ${q === 4 ? "selected" : ""}>${weight(q)}</option>`
    ).join("");
    return `<article class="card">
      <div class="art"><svg aria-hidden="true" viewBox="0 0 100 60"><use href="#${id}"/></svg></div>
      <h3>${name}</h3><p class="price">${money(price)} / كيلو</p>
      <label>الوزن <select id="qty-${id}" aria-label="وزن ${name}">${options}</select></label>
      <button class="add" data-add="${id}">أضف للطلب</button>
    </article>`;
  }).join("");
}

function getBill() {
  const items = products.filter(p => order.has(p.id)).map(p => {
    const q = order.get(p.id);
    const piastres = Math.round(p.price * 100 * q / 4);
    return { ...p, q, piastres };
  });
  const total = items.reduce((sum, item) => sum + item.piastres, 0) / 100;
  return { items, total };
}

function renderOrder() {
  const { items, total } = getBill();
  byId("lines").innerHTML = items.map(({ id, name, q, piastres }) =>
    `<div class="row" data-id="${id}">
      <strong>${name}</strong>
      <div class="stepper">
        <button data-action="plus" aria-label="زوّد ربع كيلو ${name}">+</button>
        <span>${weight(q)}</span>
        <button data-action="minus" aria-label="قلّل ربع كيلو ${name}" ${q === 1 ? "disabled" : ""}>−</button>
      </div>
      <span class="line-price">${money(piastres / 100)}</span>
      <button data-action="remove" aria-label="شيل ${name} من الطلب">شيل</button>
    </div>`
  ).join("") || '<p class="empty">طلبك لسه فاضي. اختار الفراخ والوزن اللي يعجبك.</p>';
  byId("total").textContent = money(total);
  byId("count").textContent = number.format(items.length);
  byId("copy").disabled = !items.length;
  byId("manual").hidden = true;
}

byId("cards").addEventListener("click", event => {
  const button = event.target.closest("[data-add]");
  if (!button) return;
  const id = button.dataset.add;
  const q = Number(byId("qty-" + id).value);
  order.set(id, (order.get(id) || 0) + q);
  renderOrder();
  announce(`ضفنا ${weight(q)} ${products.find(p => p.id === id).name} لطلبك.`);
});

byId("lines").addEventListener("click", event => {
  const button = event.target.closest("[data-action]");
  if (!button) return;
  const id = button.closest(".row").dataset.id;
  const action = button.dataset.action;
  if (action === "remove") order.delete(id);
  else order.set(id, Math.max(1, order.get(id) + (action === "plus" ? 1 : -1)));
  renderOrder();
  const row = document.querySelector(`[data-id="${id}"]`);
  const next = row?.querySelector(`[data-action="${action}"]:enabled`) ||
    row?.querySelector("button") || document.querySelector("#lines button") || document.querySelector(".add");
  next?.focus({ preventScroll: true });
});

byId("copy").addEventListener("click", async () => {
  const { items, total } = getBill();
  const summary = ["طلبي من ابو بسام", ...items.map(item =>
    `${item.name} — ${weight(item.q)} — ${money(item.piastres / 100)}`
  ), `الإجمالي ${money(total)}`].join("\n");
  try {
    await navigator.clipboard.writeText(summary);
  } catch {
    const field = byId("manual");
    field.value = summary;
    field.hidden = false;
    field.focus();
    field.select();
    let copied = false;
    try { copied = document.execCommand("copy"); } catch { /* Use the selected text. */ }
    if (!copied) {
      announce("نص الطلب متحدّد. اختار نسخ من جهازك.");
      return;
    }
    field.hidden = true;
    byId("copy").focus();
  }
  announce("طلبك اتنسخ.");
});

renderProducts();
renderOrder();
byId(search).addEventListener("input", function () {
    const searchText = this.value.trim();
    document.querySelectorAll(".card").forEach(card => {
        const name = card.querySelector("h3").textContent;
        card.hidden = !name.includes(searchText);
     });
});