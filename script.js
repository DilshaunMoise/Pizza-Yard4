/* =========================================================
   Lucia Pizza Co. — configuration + ordering logic
   =========================================================
   EMAIL SETUP:
   1) Create a free Formspree form.
   2) Put the form endpoint in EMAIL_CONFIG.endpoint below.
      Example: https://formspree.io/f/xxxxxxxx
   3) The business email is configured inside Formspree.
      You do NOT put an email password/API secret here.
   ========================================================= */

const CONFIG = {
  businessName: "Pizza Yard",
  businessPhone: "7121777",
  orderPhones: ["7121777", "4603191", "5187562"],
  location: "Ti Rocher, Castries, Saint Lucia",

  // Pricing:
  // 12" pizza, 1 topping = $20
  // 12" pizza, 2 toppings = $25
  // Every topping after the first 2 = +$3
  basePizzaPrice: 20.00,
  twoToppingPrice: 25.00,
  includedToppings: 2,
  extraToppingPrice: 3.00,

  // Delivery is available for orders of 3 boxes or more.
  deliveryMinimumBoxes: 3,
  deliveryFee: 5.00,

  // REQUIRED: replace this placeholder with your Formspree endpoint.
  // Do not put a private password or API secret in this file.
  emailService: {
    provider: "Formspree",
    endpoint: "YOUR_EMAIL_SERVICE_ENDPOINT"
  },

  sizes: {
    '12"': 25.00
  },

  bases: [
    { id: "classic", name: "Classic Tomato", description: "Rich tomato sauce & herbs" }
  ],

  toppings: {
    cheese: [],
    meat: [
      { id: "pepperoni", name: "Pepperoni" },
      { id: "tuna", name: "Tuna" },
      { id: "bacon", name: "Bacon" },
      { id: "ham", name: "Ham" },
      { id: "sausage", name: "Sausage" }
    ],
    vegetables: [
      { id: "corn", name: "Corn" },
      { id: "mushroom", name: "Mushroom" },
      { id: "bell-pepper", name: "Bell Peppers" }
    ],
    other: []
  },

  menu: [
    { name: '12" One-Topping Pizza', description: "Choose any one topping from our selection.", price: 20, toppings: ["Your choice of 1 topping"], preset: [] },
    { name: '12" Two-Topping Pizza', description: "Choose any two toppings from our selection.", price: 25, toppings: ["Your choice of 2 toppings"], preset: [] }
  ]
};

const state = {
  size: "Medium",
  base: "classic",
  toppings: new Set(),
  quantity: 1
};

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

const money = (value) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);

function allToppings() {
  return Object.values(CONFIG.toppings).flat();
}

function toppingById(id) {
  return allToppings().find((t) => t.id === id);
}

function calculate() {
  const toppingCount = state.toppings.size;
  const basePrice =
    toppingCount >= 2
      ? CONFIG.twoToppingPrice
      : CONFIG.basePizzaPrice;

  const extraCount = Math.max(0, toppingCount - CONFIG.includedToppings);
  const extraCost = extraCount * CONFIG.extraToppingPrice;
  const pizzaUnitTotal = basePrice + extraCost;
  const pizzaSubtotal = pizzaUnitTotal * state.quantity;

  const fulfillment = document.querySelector('input[name="fulfillment"]:checked')?.value || "Pickup";
  const deliveryEligible = fulfillment === "Delivery" && state.quantity >= CONFIG.deliveryMinimumBoxes;
  const deliveryFee = deliveryEligible ? CONFIG.deliveryFee : 0;
  const deliveryMessage =
    fulfillment === "Delivery"
      ? (state.quantity >= CONFIG.deliveryMinimumBoxes
          ? `Delivery fee: ${money(CONFIG.deliveryFee)}`
          : `Delivery available for ${CONFIG.deliveryMinimumBoxes} boxes or more`)
      : "";

  const total = pizzaSubtotal + deliveryFee;

  return {
    basePrice,
    toppingCount,
    extraCount,
    extraCost,
    pizzaUnitTotal,
    pizzaSubtotal,
    deliveryFee,
    deliveryEligible,
    deliveryMessage,
    total
  };
}

function renderSizes() {
  $("#sizeOptions").innerHTML = Object.entries(CONFIG.sizes).map(([name, price]) => `
    <label class="choice-card">
      <input type="radio" name="pizza_size" value="${name}" ${state.size === name ? "checked" : ""}>
      <strong>${name}</strong>
      <small>${money(price)} base price</small>
    </label>
  `).join("");

  $$("#sizeOptions input").forEach(input => {
    input.addEventListener("change", () => {
      state.size = input.value;
      updateSummary();
    });
  });
}

function renderBases() {
  $("#baseOptions").innerHTML = CONFIG.bases.map(base => `
    <label class="choice-card">
      <input type="radio" name="pizza_base" value="${base.id}" ${state.base === base.id ? "checked" : ""}>
      <strong>${base.name}</strong>
      <small>${base.description}</small>
    </label>
  `).join("");

  $$("#baseOptions input").forEach(input => {
    input.addEventListener("change", () => {
      state.base = input.value;
      updateSummary();
    });
  });
}

function renderToppings() {
  const targetMap = {
    cheese: "#cheeseOptions",
    meat: "#meatOptions",
    vegetables: "#vegetableOptions",
    other: "#otherOptions"
  };

  Object.entries(CONFIG.toppings).forEach(([group, toppings]) => {
    $(targetMap[group]).innerHTML = toppings.map(topping => `
      <label class="topping-option">
        <input type="checkbox" name="toppings" value="${topping.id}" ${state.toppings.has(topping.id) ? "checked" : ""}>
        <strong>${topping.name}</strong>
        <small>+$${CONFIG.extraToppingPrice.toFixed(2)} after first ${CONFIG.includedToppings}</small>
      </label>
    `).join("");

    $(`${targetMap[group]}`).querySelectorAll("input").forEach(input => {
      input.addEventListener("change", () => {
        if (input.checked) state.toppings.add(input.value);
        else state.toppings.delete(input.value);
        updateSummary();
      });
    });
  });
}

function selectedToppingNames() {
  return [...state.toppings].map(id => toppingById(id)?.name).filter(Boolean);
}

function updateSummary() {
  const calc = calculate();
  const base = CONFIG.bases.find(b => b.id === state.base);

  $("#summaryPizzaName").textContent = `${state.size} Pizza`;
  $("#summaryBase").textContent = base?.name ?? "";
  $("#summaryBasePrice").textContent = money(calc.basePrice);
  $("#summaryExtraCount").textContent = calc.extraCount;
  $("#summaryExtraCost").textContent = money(calc.extraCost);
  $("#summaryQuantity").textContent = state.quantity;
  $("#summaryDeliveryFee").textContent = money(calc.deliveryFee);
  $("#summaryDeliveryRow").classList.toggle("hidden", calc.deliveryFee === 0);
  $("#summaryTotal").textContent = money(calc.total);
  $("#qtyValue").textContent = state.quantity;

  const names = selectedToppingNames();
  $("#summaryToppings").innerHTML = names.length
    ? names.map(name => `<span class="topping-pill">${name}</span>`).join("")
    : `<span class="empty-summary">Choose your toppings</span>`;
}

function buildOrderText() {
  const calc = calculate();
  const base = CONFIG.bases.find(b => b.id === state.base);
  const fulfillment = document.querySelector('input[name="fulfillment"]:checked')?.value || "Pickup";
  const address = $("#deliveryAddress").value.trim();
  const instructions = $("#instructions").value.trim();
  const name = $("#customerName").value.trim();
  const phone = $("#customerPhone").value.trim();
  const email = $("#customerEmail").value.trim();

  return [
    "NEW PIZZA ORDER 🍕",
    "",
    "Customer:",
    name,
    "",
    "Phone:",
    phone,
    "",
    "Email:",
    email,
    "",
    "Order:",
    `${state.size} Pizza`,
    `Base: ${base?.name || ""}`,
    "",
    "Toppings:",
    ...(selectedToppingNames().length ? selectedToppingNames().map(t => `- ${t}`) : ["- None"]),
    "",
    `Base price: ${money(calc.basePrice)}`,
    `Included toppings: ${CONFIG.includedToppings}`,
    `Extra toppings: ${calc.extraCount}`,
    `Extra topping cost: ${money(calc.extraCost)}`,
    `Quantity: ${state.quantity}`,
    "",
    `Delivery: ${fulfillment === "Delivery" ? "Yes" : "No"}`,
    ...(fulfillment === "Delivery" ? [
      `Delivery fee: ${calc.deliveryFee ? money(calc.deliveryFee) : "Not applicable"}`,
      `Address: ${address}`
    ] : []),
    "",
    "Special instructions:",
    instructions || "None",
    "",
    `TOTAL: ${money(calc.total)}`
  ].join("\n");
}

function updateHiddenFields() {
  const calc = calculate();
  $("#orderDetails").value = buildOrderText();
  $("#hiddenBasePrice").value = money(calc.basePrice);
  $("#hiddenIncludedToppings").value = CONFIG.includedToppings;
  $("#hiddenExtraToppings").value = calc.extraCount;
  $("#hiddenExtraCost").value = money(calc.extraCost);
  $("#hiddenQuantity").value = state.quantity;
  $("#hiddenTotal").value = money(calc.total);
  const deliveryFeeField = $("#hiddenDeliveryFee");
  if (deliveryFeeField) deliveryFeeField.value = money(calc.deliveryFee);
}

function setupQuantity() {
  $("#qtyMinus").addEventListener("click", () => {
    state.quantity = Math.max(1, state.quantity - 1);
    updateSummary();
  });
  $("#qtyPlus").addEventListener("click", () => {
    state.quantity = Math.min(20, state.quantity + 1);
    updateSummary();
  });
}

function setupFulfillment() {
  $$('input[name="fulfillment"]').forEach(input => {
    input.addEventListener("change", () => {
      const delivery = input.value === "Delivery" && input.checked;
      $("#addressWrap").classList.toggle("hidden", !delivery);
      $("#deliveryAddress").required = delivery;
      if (!delivery) $("#deliveryAddress").value = "";
    });
  });
}

function validPhone(phone) {
  const digits = phone.replace(/\D/g, "");
  return digits.length >= 7 && digits.length <= 15;
}

function showFormError(message) {
  $("#formMessage").textContent = message;
  $("#formMessage").scrollIntoView({ behavior: "smooth", block: "center" });
}

function validateForm() {
  const form = $("#orderForm");
  $("#formMessage").textContent = "";

  if (!form.checkValidity()) {
    form.reportValidity();
    return false;
  }

  if (!validPhone($("#customerPhone").value)) {
    showFormError("Please enter a valid phone number.");
    $("#customerPhone").focus();
    return false;
  }

  if (state.toppings.size < 1) {
    showFormError("Please choose at least one topping.");
    document.querySelector(".topping-group").scrollIntoView({ behavior: "smooth", block: "center" });
    return false;
  }

  const delivery = document.querySelector('input[name="fulfillment"]:checked')?.value === "Delivery";
  if (delivery && !$("#deliveryAddress").value.trim()) {
    showFormError("Please enter your delivery address.");
    $("#deliveryAddress").focus();
    return false;
  }

  if (delivery && state.quantity < CONFIG.deliveryMinimumBoxes) {
    showFormError(`Delivery is available for orders of ${CONFIG.deliveryMinimumBoxes} boxes or more. Please increase the quantity or choose Pickup.`);
    return false;
  }

  return true;
}

async function submitOrder(event) {
  event.preventDefault();
  if (!validateForm()) return;

  if (!CONFIG.emailService.endpoint || CONFIG.emailService.endpoint === "YOUR_EMAIL_SERVICE_ENDPOINT") {
    showFormError("Email ordering is not connected yet. Replace YOUR_EMAIL_SERVICE_ENDPOINT in script.js with your Formspree form endpoint.");
    return;
  }

  updateHiddenFields();

  const submitBtn = $("#submitBtn");
  submitBtn.disabled = true;
  submitBtn.classList.add("loading");
  $("#formMessage").textContent = "";

  try {
    const formData = new FormData($("#orderForm"));

    const response = await fetch(CONFIG.emailService.endpoint, {
      method: "POST",
      body: formData,
      headers: { Accept: "application/json" }
    });

    if (!response.ok) {
      let detail = "";
      try {
        const data = await response.json();
        detail = data?.errors?.map(e => e.message).join(" ") || "";
      } catch (_) {}
      throw new Error(detail || "The email service could not accept the order.");
    }

    $("#confirmedTotal").textContent = money(calculate().total);
    $("#confirmationModal").hidden = false;
    document.body.classList.add("modal-open");
  } catch (error) {
    console.error(error);
    showFormError(`We couldn't send the order. ${error.message} Please check your connection and try again.`);
  } finally {
    submitBtn.disabled = false;
    submitBtn.classList.remove("loading");
  }
}

function resetOrder() {
  state.size = "Medium";
  state.base = "classic";
  state.toppings = new Set();
  state.quantity = 1;

  $("#orderForm").reset();
  $("#addressWrap").classList.add("hidden");
  $("#deliveryAddress").required = false;
  $("#formMessage").textContent = "";

  renderSizes();
  renderBases();
  renderToppings();
  updateSummary();

  $("#confirmationModal").hidden = true;
  document.body.classList.remove("modal-open");
  $("#builder").scrollIntoView({ behavior: "smooth" });
}

function renderMenu() {
  $("#menuGrid").innerHTML = CONFIG.menu.map((item, index) => `
    <article class="pizza-card">
      <div class="pizza-image" aria-hidden="true"><span>${["🧀","🍕","🥩","🍍","🥬","🍗"][index]}</span></div>
      <div class="pizza-card-content">
        <h3>${item.name}</h3>
        <p>${item.description}</p>
        <div class="pizza-meta">
          <span class="price">From ${money(item.price)}</span>
          <button class="btn btn-primary small-btn" type="button" data-preset="${index}">Customize</button>
        </div>
      </div>
    </article>
  `).join("");

  $$("[data-preset]").forEach(button => {
    button.addEventListener("click", () => applyPreset(Number(button.dataset.preset)));
  });
}

function applyPreset(index) {
  const item = CONFIG.menu[index];
  state.toppings = new Set(item.preset);
  state.size = item.name === "Meat Lovers" ? "Large" : "Medium";
  renderSizes();
  renderToppings();
  updateSummary();
  $("#builder").scrollIntoView({ behavior: "smooth" });
}

function setupNav() {
  $("#navToggle").addEventListener("click", () => {
    const open = $("#navLinks").classList.toggle("open");
    $("#navToggle").setAttribute("aria-expanded", String(open));
  });

  $$("#navLinks a").forEach(link => link.addEventListener("click", () => {
    $("#navLinks").classList.remove("open");
    $("#navToggle").setAttribute("aria-expanded", "false");
  }));
}

document.addEventListener("DOMContentLoaded", () => {
  $("#year").textContent = new Date().getFullYear();
  renderMenu();
  renderSizes();
  renderBases();
  renderToppings();
  setupQuantity();
  setupFulfillment();
  setupNav();
  updateSummary();

  $("#orderForm").addEventListener("submit", submitOrder);
  $("#anotherOrder").addEventListener("click", resetOrder);
});
