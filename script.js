import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";

import {
  getFirestore,
  collection,
  addDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";


const firebaseConfig = {
  apiKey: "AIzaSyAKxuQkI2lvi6rplB4U8zLjH9J167Knuws",
  authDomain: "velora-b9362.firebaseapp.com",
  projectId: "velora-b9362",
  storageBucket: "velora-b9362.firebasestorage.app",
  messagingSenderId: "633031673727",
  appId: "1:633031673727:web:9d839f70fbf11f71e03c4a",
  measurementId: "G-RTNJYGYDFB"
};

const app = initializeApp(firebaseConfig);

const db = getFirestore(app);
const items = [

{
id:1,
name:'The Sculpted Blazer',
cat:'Women',
price:8900,
img:'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=700&q=85',
tag:'Bestseller'
},

{
id:2,
name:'Everyday Linen Shirt',
cat:'Men',
price:5200,
img:'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=700&q=85',
tag:'New'
},

{
id:3,
name:'Soft Form Dress',
cat:'Women',
price:7600,
img:'https://images.unsplash.com/photo-1539008835657-9e8e9680c956?auto=format&fit=crop&w=700&q=85',
tag:'Limited'
},

{
id:4,
name:'The Weekend Tote',
cat:'Accessories',
price:3900,
img:'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=700&q=85',
tag:'Essential'
},

{
id:5,
name:'Modern Tailored Set',
cat:'Men',
price:11200,
img:'https://images.unsplash.com/photo-1617127365659-c47fa864d8bc?auto=format&fit=crop&w=700&q=85',
tag:'New'
},

{
id:6,
name:'Classic Day Bag',
cat:'Accessories',
price:6400,
img:'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=700&q=85',
tag:'Popular'
},

{
id:7,
name:'The Evening Edit',
cat:'Women',
price:9800,
img:'https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=700&q=85',
tag:'Just in'
},

{
id:8,
name:'Relaxed Knit Polo',
cat:'Men',
price:4700,
img:'https://images.unsplash.com/photo-1627225924765-552d49cf47ad?auto=format&fit=crop&w=700&q=85',
tag:'Essential'
}

];

let cart = [];
let selected = null;
let filter = 'All';
let orderProduct = null;

const money = n => 'Rs. ' + n.toLocaleString('en-PK');


/* DISPLAY PRODUCTS */

function render() {

let q = document.getElementById('search').value.toLowerCase();

let list = items.filter(x =>
(filter === 'All' || x.cat === filter) &&
(x.name.toLowerCase().includes(q) || x.cat.toLowerCase().includes(q))
);

document.getElementById('products').innerHTML = list.map(x => `

<article class="product" onclick="openProduct(${x.id})">

<div class="photo">

<img src="${x.img}" alt="${x.name}" loading="lazy">

<span class="tag">${x.tag}</span>

<button class="quick" onclick="event.stopPropagation();openProduct(${x.id})">
Quick view +
</button>

</div>

<div class="prod-meta">

<div>
<div class="prod-name">${x.name}</div>
<div class="prod-type">${x.cat}</div>
</div>

<div class="price">${money(x.price)}</div>

</div>

</article>

`).join('');

}


/* PRODUCT DETAILS */

function openProduct(id) {

selected = items.find(x => x.id === id);

document.getElementById('modalImg').src = selected.img;

document.getElementById('modalName').textContent = selected.name;

document.getElementById('modalCat').textContent = selected.cat;

document.getElementById('modalPrice').textContent = money(selected.price);

document.querySelectorAll('.size').forEach((b,i) =>
b.classList.toggle('selected', i === 1)
);

document.getElementById('overlay').classList.add('show');

document.getElementById('modal').classList.add('show');

}


function closePanels() {

document.getElementById('overlay').classList.remove('show');

document.getElementById('modal').classList.remove('show');

document.getElementById('drawer').classList.remove('show');

}


/* SIZE SELECTION */

document.querySelectorAll('.size').forEach(button => {

button.addEventListener('click', () => {

document.querySelectorAll('.size').forEach(x =>
x.classList.remove('selected')
);

button.classList.add('selected');

});

});


/* BUY NOW - ORDER FORM */

function openOrderForm() {

orderProduct = selected;
document.getElementById('orderQty').disabled = false;
document.getElementById('orderSize').disabled = false;
const size = document.querySelector('.size.selected')?.textContent || 'M';

document.getElementById('orderSize').value = size;

document.getElementById('orderQty').value = 1;

document.getElementById('orderProduct').innerHTML = `

<img src="${orderProduct.img}" alt="${orderProduct.name}">

<div>
<strong>${orderProduct.name}</strong>
<span>${money(orderProduct.price)} · Size ${size}</span>
</div>

`;

document.getElementById('orderTotal').textContent = money(orderProduct.price);

document.getElementById('modal').classList.remove('show');

document.getElementById('orderOverlay').classList.add('show');

document.getElementById('orderModal').classList.add('show');

}


function closeOrderForm() {

document.getElementById('orderOverlay').classList.remove('show');

document.getElementById('orderModal').classList.remove('show');

}


/* QUANTITY AND TOTAL */
document.getElementById('orderQty').addEventListener('input', () => {

  if (!orderProduct) return;

  const quantity = Math.max(1, Math.min(10,
    Number(document.getElementById('orderQty').value) || 1
  ));

  document.getElementById('orderTotal').textContent =
    money(orderProduct.price * quantity);

});


/* ORDER SIZE */

document.getElementById('orderSize').addEventListener('change', () => {

const size = document.getElementById('orderSize').value;

document.querySelectorAll('.size').forEach(b =>
b.classList.toggle('selected', b.textContent === size)
);

});


/* PLACE ORDER - FIREBASE */

document.getElementById('orderForm').addEventListener('submit', async e => {

  e.preventDefault();

  const data = Object.fromEntries(
    new FormData(e.target).entries()
  );

  const isCartOrder = cart.length > 0 && !orderProduct;

  if (!data.name.trim() || !data.phone.trim() ||
      !data.address.trim() || !data.city.trim()) {
    alert('Please complete all customer details.');
    return;
  }

  let products = [];

  if (isCartOrder) {
    products = [...cart];
  } else {
    const quantity = Number(data.quantity);

    if (!orderProduct || !Number.isInteger(quantity) ||
        quantity < 1 || quantity > 10) {
      alert('Please enter a valid quantity.');
      return;
    }

    products = [{
      ...orderProduct,
      size: data.size,
      qty: quantity
    }];
  }

  try {

    for (const product of products) {

      const order = {
        name: data.name.trim(),
        phone: data.phone.trim(),
        address: data.address.trim(),
        city: data.city.trim(),
        quantity: product.qty,
        size: product.size,
        productId: product.id,
        productName: product.name,
        price: product.price,
        total: product.price * product.qty,
        status: 'new',
        createdAt: serverTimestamp()
      };

      await addDoc(collection(db, 'orders'), order);
    }

    alert('Thank you, ' + data.name + '! Your order has been received.');

    cart = [];
    orderProduct = null;

    updateCart();
    closeOrderForm();

    document.getElementById('orderQty').disabled = false;
    document.getElementById('orderSize').disabled = false;

    e.target.reset();

  } catch (error) {

    console.error('Firebase Error:', error);

    alert('Order could not be saved. Please try again.');

  }

});
/* SHOPPING CART */

function addToCart(product, size) {

  let found = cart.find(x =>
    x.id === product.id && x.size === size
  );

  if (found) {
    if (found.qty >= 10) {
      alert('Maximum quantity is 10.');
      return;
    }
    found.qty++;
  } else {
    cart.push({...product, size, qty: 1});
  }

  updateCart();
}
function addSelectedToCart() {

  if (!selected) return;

  const size = document.querySelector('.size.selected')?.textContent || 'M';

  addToCart(selected, size);

  closePanels();

  alert('Product added to your bag!');
}

function updateCart() {

let count = cart.reduce((a,x) => a+x.qty,0);

let sum = cart.reduce((a,x) => a+x.price*x.qty,0);

document.getElementById('cartCount').textContent = count;

document.getElementById('bagCount').textContent = '('+count+')';

document.getElementById('subtotal').textContent = money(sum);

document.getElementById('cartItems').innerHTML = cart.length ?

cart.map(x => `

<div class="cart-item">

<img src="${x.img}">

<div>
<strong>${x.name}</strong>
<small>Size: ${x.size} · ${money(x.price)}</small>
<div class="cart-qty">
  <button onclick="changeCartQty(${x.id}, '${x.size}', -1)">−</button>
  <span>${x.qty}</span>
  <button onclick="changeCartQty(${x.id}, '${x.size}', 1)">+</button>
</div>
</div>

</div>

`).join('')

: '<div class="empty">Your bag is empty.</div>';

}
function changeCartQty(id, size, change) {
  const item = cart.find(x => x.id === id && x.size === size);

  if (!item) return;

  item.qty += change;

  if (item.qty <= 0) {
    cart = cart.filter(x => !(x.id === id && x.size === size));
  }

  if (item.qty > 10) item.qty = 10;

  updateCart();
}

function openCart() {

document.getElementById('overlay').classList.add('show');

document.getElementById('drawer').classList.add('show');

}

function checkout() {

  if (cart.length === 0) {
    alert('Your bag is empty!');
    return;
  }

  orderProduct = null;

  document.getElementById('orderProduct').innerHTML = cart.map(x => `
    <div class="order-cart-item">
      <img src="${x.img}" alt="${x.name}">
      <div>
        <strong>${x.name}</strong>
        <span>Size: ${x.size} · Qty: ${x.qty}</span>
        <span>${money(x.price * x.qty)}</span>
      </div>
    </div>
  `).join('');

  document.getElementById('orderQty').value = 1;
  document.getElementById('orderQty').disabled = true;
  document.getElementById('orderSize').disabled = true;

  document.getElementById('orderTotal').textContent =
    money(cart.reduce((sum, x) => sum + x.price * x.qty, 0));

  closePanels();

  document.getElementById('orderOverlay').classList.add('show');
  document.getElementById('orderModal').classList.add('show');
}


/* FILTERS */

document.querySelectorAll('.chip').forEach(button => {

button.addEventListener('click', () => {

document.querySelectorAll('.chip').forEach(x =>
x.classList.remove('active')
);

button.classList.add('active');

filter = button.dataset.filter;

render();

});

});


/* SEARCH */

document.getElementById('search').addEventListener('input',render);


/* 3D ROTATING PRODUCTS */

document.getElementById('ring').innerHTML = items.slice(0,6).map(x => `

<div class="ring-card">
<img src="${x.img}" alt="${x.name}">
</div>

`).join('');


/* START WEBSITE */

// Make functions available to HTML onclick

window.openProduct = openProduct;
window.closePanels = closePanels;
window.openOrderForm = openOrderForm;
window.closeOrderForm = closeOrderForm;
window.openCart = openCart;
window.checkout = checkout;
render();

updateCart();
window.addSelectedToCart = addSelectedToCart;
window.changeCartQty = changeCartQty;