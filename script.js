
const foods = [
  { id: 1, name: "Margherita Pizza", category: "Pizza", price: 199, emoji: "🍕" },
  { id: 2, name: "Cheese Pizza", category: "Pizza", price: 249, emoji: "🍕" },
  { id: 3, name: "Veg Burger", category: "Burger", price: 99, emoji: "🍔" },
  { id: 4, name: "Cheese Burger", category: "Burger", price: 149, emoji: "🍔" },
  { id: 5, name: "Chicken Biryani", category: "Biryani", price: 220, emoji: "🍛" },
  { id: 6, name: "Veg Biryani", category: "Biryani", price: 160, emoji: "🍚" },
  { id: 7, name: "Cold Drink", category: "Drinks", price: 40, emoji: "🥤" },
  { id: 8, name: "Fresh Juice", category: "Drinks", price: 70, emoji: "🧃" }
];

let cart = JSON.parse(localStorage.getItem("foodCart") || "[]");
let orders = JSON.parse(localStorage.getItem("foodOrders") || "[]");

function saveData() {
  localStorage.setItem("foodCart", JSON.stringify(cart));
  localStorage.setItem("foodOrders", JSON.stringify(orders));
}

function displayFoods(category = "All") {
  const foodList = document.getElementById("foodList");
  foodList.innerHTML = "";

  const filtered = category === "All"
    ? foods
    : foods.filter(food => food.category === category);

  filtered.forEach(food => {
    const card = document.createElement("div");
    card.className = "food-card";

    const image = document.createElement("div");
    image.className = "food-image";
    image.textContent = food.emoji;

    const name = document.createElement("h3");
    name.textContent = food.name;

    const price = document.createElement("p");
    price.textContent = "₹" + food.price;

    const button = document.createElement("button");
    button.textContent = "Add to Cart";
    button.onclick = () => addToCart(food.id);

    card.append(image, name, price, button);
    foodList.appendChild(card);
  });
}

function filterFood(category) {
  displayFoods(category);
}

function addToCart(id) {
  const existing = cart.find(item => item.id === id);

  if (existing) {
    existing.quantity++;
  } else {
    cart.push({ id, quantity: 1 });
  }

  saveData();
  displayCart();
}

function changeQuantity(id, amount) {
  const item = cart.find(item => item.id === id);

  if (!item) return;

  item.quantity += amount;

  if (item.quantity <= 0) {
    cart = cart.filter(item => item.id !== id);
  }

  saveData();
  displayCart();
}

function removeItem(id) {
  cart = cart.filter(item => item.id !== id);
  saveData();
  displayCart();
}

function displayCart() {
  const cartItems = document.getElementById("cartItems");
  cartItems.innerHTML = "";

  let total = 0;

  if (cart.length === 0) {
    cartItems.textContent = "Your cart is empty. Add some delicious food!";
    cartItems.className = "empty";
  } else {
    cartItems.className = "";

    cart.forEach(item => {
      const food = foods.find(f => f.id === item.id);
      if (!food) return;

      const subtotal = food.price * item.quantity;
      total += subtotal;

      const row = document.createElement("div");
      row.className = "cart-item";

      const details = document.createElement("div");
      details.textContent =
        `${food.emoji} ${food.name} - ₹${food.price} × ${item.quantity} = ₹${subtotal}`;

      const controls = document.createElement("div");
      controls.className = "cart-controls";

      const minus = document.createElement("button");
      minus.textContent = "−";
      minus.onclick = () => changeQuantity(item.id, -1);

      const count = document.createElement("span");
      count.textContent = item.quantity;

      const plus = document.createElement("button");
      plus.textContent = "+";
      plus.onclick = () => changeQuantity(item.id, 1);

      const remove = document.createElement("button");
      remove.textContent = "Remove";
      remove.className = "remove-btn";
      remove.onclick = () => removeItem(item.id);

      controls.append(minus, count, plus, remove);
      row.append(details, controls);
      cartItems.appendChild(row);
    });
  }

  document.getElementById("totalPrice").textContent = total;
}

function placeOrder() {
  if (cart.length === 0) {
    alert("Please add food items to your cart first!");
    return;
  }

  const customerName = prompt("Enter your name:");

  if (!customerName || !customerName.trim()) {
    alert("Please enter a valid name.");
    return;
  }

  const total = cart.reduce((sum, item) => {
    const food = foods.find(f => f.id === item.id);
    return sum + (food ? food.price * item.quantity : 0);
  }, 0);

  const order = {
    id: Date.now(),
    customer: customerName.trim(),
    items: cart.map(item => ({ ...item })),
    total,
    date: new Date().toLocaleString()
  };

  orders.unshift(order);
  cart = [];

  saveData();
  displayCart();
  displayOrders();

  alert("Order placed successfully! Thank you for ordering.");
}

function displayOrders() {
  const history = document.getElementById("orderHistory");
  history.innerHTML = "";

  if (orders.length === 0) {
    history.textContent = "No orders placed yet.";
    history.className = "empty";
    return;
  }

  history.className = "";

  orders.forEach(order => {
    const card = document.createElement("div");
    card.className = "order-card";

    const title = document.createElement("h3");
    title.textContent = "Order #" + order.id;

    const customer = document.createElement("p");
    customer.textContent = "Customer: " + order.customer;

    const date = document.createElement("p");
    date.textContent = "Date: " + order.date;

    const items = document.createElement("p");
    items.textContent = "Items: " + order.items.map(item => {
      const food = foods.find(f => f.id === item.id);
      return food ? `${food.name} × ${item.quantity}` : "";
    }).filter(Boolean).join(", ");

    const total = document.createElement("strong");
    total.textContent = "Total: ₹" + order.total;

    card.append(title, customer, date, items, total);
    history.appendChild(card);
  });
}

displayFoods();
displayCart();
displayOrders();
