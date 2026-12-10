// NovaShop demo storefront interactions
const money = n => "₹" + Number(n).toLocaleString("en-IN");
const readCart = () => JSON.parse(localStorage.getItem("novashop-cart") || "[]");
const saveCart = cart => { localStorage.setItem("novashop-cart", JSON.stringify(cart)); updateCartCount(); };
function updateCartCount(){
  const count = readCart().reduce((sum,item)=>sum+item.quantity,0);
  document.querySelectorAll(".cart-count").forEach(el=>el.textContent=count);
}
function productCard(p){
 return `<article class="product-card"><a href="product.html?id=${p.id}"><div class="product-image"><img src="${p.image}" alt="${p.name}" loading="lazy"><span>${p.category}</span></div><div class="product-info"><h3>${p.name}</h3><p>${money(p.price)} <del>${money(p.oldPrice)}</del></p></div></a><button class="add-btn" data-add="${p.id}">Add to cart</button></article>`;
}
function renderProducts(target, items){
 const el=document.querySelector(target); if(el) el.innerHTML=items.map(productCard).join("");
}
function addToCart(id, size = "") {
    const cart = readCart();

    const item = cart.find(x =>
        x.id === id && (x.size || "") === size
    );

    if (item) {
        item.quantity++;
    } else {
        cart.push({
            id: id,
            size: size,
            quantity: 1
        });
    }

    saveCart(cart);
    alert("Added to your cart!");
}
function renderShop(){
 const search=document.querySelector("#search-input"), category=document.querySelector("#category-filter"), sort=document.querySelector("#sort-filter");
 if(!search) return;
 const draw=()=>{
  let items=[...PRODUCTS], q=search.value.trim().toLowerCase();
  if(q) items=items.filter(p=>(p.name+" "+p.category).toLowerCase().includes(q));
  if(category.value!=="all") items=items.filter(p=>p.category===category.value);
  if(sort.value==="low") items.sort((a,b)=>a.price-b.price);
  if(sort.value==="high") items.sort((a,b)=>b.price-a.price);
  renderProducts("#shop-products",items);
  if(!items.length) document.querySelector("#shop-products").innerHTML="<p>No products found. Try another search.</p>";
 };
 [search,category,sort].forEach(el=>el.addEventListener("input",draw)); draw();
}

function renderProduct() {
    const host = document.querySelector("#product-detail");
    if (!host) return;

    const id = Number(new URLSearchParams(location.search).get("id"));
    const p = PRODUCTS.find(x => x.id === id) || PRODUCTS[0];

    const isFashion = p.category === "Fashion";

    host.innerHTML = `
        <img src="${p.image}" alt="${p.name}">

        <div>
            <p class="eyebrow">${p.category}</p>
            <h1>${p.name}</h1>

            <h2>
                ${money(p.price)}
                <del>${money(p.oldPrice)}</del>
            </h2>

            <p>${p.description}</p>

            ${isFashion ? `
                <div class="size-selection">
                    <h3>Select Size</h3>

                    <div class="size-options">
                        ${["XS","S","M","L","XL","XXL"].map(size => `
                            <button
                                type="button"
                                class="size-btn"
                                data-size="${size}"
                                aria-pressed="false">
                                ${size}
                            </button>
                        `).join("")}
                    </div>

                    <p id="size-feedback" class="feedback"></p>
                </div>
            ` : ""}

            <p class="muted">
                Demo product · Taxes and delivery calculated at checkout by a real store.
            </p>

            <button class="btn"
                data-add="${p.id}"
                data-product-page="true">
                Add to cart
            </button>

            <p><a class="text-link" href="shop.html">← Back to shop</a></p>
        </div>
    `;
}

function renderCart() {
    const host = document.querySelector("#cart-content");
    if (!host) return;

    const cart = readCart();

    if (!cart.length) {
        host.innerHTML = `
            <div class="empty-cart">
                <h2>Your cart is empty</h2>
                <p>Find something you love in the shop.</p>
                <a class="btn" href="shop.html">Continue shopping</a>
            </div>
        `;
        return;
    }

    let subtotal = 0;

    const rows = cart.map(item => {
        const p = PRODUCTS.find(x => x.id === item.id);
        if (!p) return "";

        subtotal += p.price * item.quantity;

        return `
            <div class="cart-row">
                <img src="${p.image}" alt="${p.name}">

                <div class="cart-product">
                    <h3>${p.name}</h3>
                    ${item.size ? `<p>Size: ${item.size}</p>` : ""}
                    <p>${money(p.price)}</p>
                </div>

                <div class="quantity">
                    <button data-qty="${p.id}" data-size="${item.size || ""}"
                        data-change="-1">−</button>

                    <span>${item.quantity}</span>

                    <button data-qty="${p.id}" data-size="${item.size || ""}"
                        data-change="1">+</button>
                </div>

                <strong>${money(p.price * item.quantity)}</strong>

                <button class="remove-btn"
                    data-remove="${p.id}"
                    data-size="${item.size || ""}">
                    Remove
                </button>
            </div>
        `;
    }).join("");

    host.innerHTML = `
        <div class="cart-layout">
            <div>${rows}</div>

            <aside class="summary">
                <h2>Order summary</h2>

                <p>
                    <span>Subtotal</span>
                    <strong>${money(subtotal)}</strong>
                </p>

                <p>
                    <span>Shipping</span>
                    <strong>Calculated later</strong>
                </p>

                <hr>

                <p class="total">
                    <span>Total</span>
                    <strong>${money(subtotal)}</strong>
                </p>

                <button class="btn full" id="checkout-btn">
                    Proceed to checkout
                </button>

                <small>Demo only: no real payment is collected.</small>
            </aside>
        </div>
    `;
}

document.addEventListener("click", e => {

    // SIZE SELECTION
    const sizeButton = e.target.closest(".size-btn");

    if (sizeButton) {
        document.querySelectorAll(".size-btn").forEach(btn => {
            btn.classList.remove("selected");
            btn.setAttribute("aria-pressed", "false");
        });

        sizeButton.classList.add("selected");
        sizeButton.setAttribute("aria-pressed", "true");

        const feedback = document.querySelector("#size-feedback");
        if (feedback) {
            feedback.textContent = "Selected size: " + sizeButton.dataset.size;
        }
    }

    // ADD TO CART
    const add = e.target.closest("[data-add]");

    if (add) {
        let size = "";

        if (add.dataset.productPage === "true") {
            const product = PRODUCTS.find(
                p => p.id === Number(add.dataset.add)
            );

            if (product && product.category === "Fashion") {
                const selected = document.querySelector(".size-btn.selected");

                if (!selected) {
                    document.querySelector("#size-feedback").textContent =
                        "Please select a size first!";
                    return;
                }

                size = selected.dataset.size;
            }
        }

        addToCart(Number(add.dataset.add), size);
    }

    // CHANGE QUANTITY
    const qty = e.target.closest("[data-qty]");

    if (qty) {
        const id = Number(qty.dataset.qty);
        const size = qty.dataset.size || "";
        const delta = Number(qty.dataset.change);

        const cart = readCart();

        const item = cart.find(x =>
            x.id === id && (x.size || "") === size
        );

        if (item) {
            item.quantity += delta;

            if (item.quantity <= 0) {
                saveCart(cart.filter(x =>
                    !(x.id === id && (x.size || "") === size)
                ));
            } else {
                saveCart(cart);
            }
        }

        renderCart();
    }

    // REMOVE PRODUCT
    const remove = e.target.closest("[data-remove]");

    if (remove) {
        const id = Number(remove.dataset.remove);
        const size = remove.dataset.size || "";

        saveCart(readCart().filter(x =>
            !(x.id === id && (x.size || "") === size)
        ));

        renderCart();
    }

    // CHECKOUT
    if (e.target.id === "checkout-btn") {
        const summary = document.querySelector(".summary");

        if (!document.querySelector("#checkout-form")) {
            summary.insertAdjacentHTML("beforeend", `
                <div class="checkout-section">
                    <h2>Checkout Details</h2>

                    <form id="checkout-form">
                        <label>Full Name</label>
                        <input type="text" name="customerName"
                            placeholder="Enter your name" required>

                        <label>Delivery Address</label>
                        <textarea name="address"
                            placeholder="Enter your full address" required></textarea>

                        <h3>Select Payment Method</h3>

                        <label class="payment-option">
                            <input type="radio" name="payment" value="UPI" required>
                            UPI (Google Pay / PhonePe / Paytm)
                        </label>

                        <label class="payment-option">
                            <input type="radio" name="payment" value="Card">
                            Credit / Debit Card
                        </label>

                        <label class="payment-option">
                            <input type="radio" name="payment" value="Cash on Delivery">
                            Cash on Delivery
                        </label>

                        <button type="submit" class="btn full">
                            Place Order
                        </button>
                    </form>
                </div>
            `);
        }

        document.querySelector("#checkout-form").scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    }
});
document.addEventListener("DOMContentLoaded",()=>{
 updateCartCount(); renderProducts("#featured-products",PRODUCTS.slice(0,4)); renderShop(); renderProduct(); renderCart();
 const form=document.querySelector("#contact-form");
 if(form) form.addEventListener("submit",e=>{e.preventDefault();document.querySelector("#contact-feedback").textContent="Thanks! This demo form does not send messages to a server.";form.reset();});
});

document.addEventListener("submit", function(e) {
    if (e.target.id !== "checkout-form") return;

    e.preventDefault();

    const form = e.target;
    const customerName = form.elements.customerName.value;
    const payment = form.elements.payment.value;

    alert(
        "Thank you, " + customerName + "!\n\n" +
        "Your NovaShop order has been placed successfully.\n" +
        "Payment Method: " + payment +
        "\n\nThis is a demo order. No payment was collected."
    );

    saveCart([]);
    renderCart();
});
