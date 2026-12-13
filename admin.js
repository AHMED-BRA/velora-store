import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";

import {
  getAuth,
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";

import {
  getFirestore,
  collection,
  getDocs,
  query,
  orderBy,
  doc,
  updateDoc
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";


/* FIREBASE CONFIG */

const firebaseConfig = {
  apiKey: "AIzaSyAKxuQkI2lvi6rplB4U8zLjH9J167Knuws",
  authDomain: "velora-b9362.firebaseapp.com",
  projectId: "velora-b9362",
  storageBucket: "velora-b9362.firebasestorage.app",
  messagingSenderId: "633031673727",
  appId: "1:633031673727:web:9d839f70fbf11f71e03c4a",
  measurementId: "G-RTNJYGYDFB"
};


/* INITIALIZE FIREBASE */

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);


/* ADMIN UID */

const ADMIN_UID = "L4yd8SOKlmZiHEbFDiVFrpnqD2w2";


/* HTML ELEMENTS */

const loginBox = document.getElementById("loginBox");
const dashboard = document.getElementById("dashboard");
const message = document.getElementById("message");
const ordersDiv = document.getElementById("orders");


/* ADMIN LOGIN */

document.getElementById("loginBtn").onclick = async () => {

  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;

  try {

    await signInWithEmailAndPassword(auth, email, password);

    message.textContent = "";

  } catch (error) {

    message.textContent = "Login failed. Check your email and password.";

    console.error(error);

  }

};


/* CHECK ADMIN */

onAuthStateChanged(auth, async user => {

  if (user && user.uid === ADMIN_UID) {

    loginBox.style.display = "none";
    dashboard.style.display = "block";

    await loadOrders();

  } else {

    dashboard.style.display = "none";
    loginBox.style.display = "block";

    if (user) {

      message.textContent = "Unauthorized Admin Account.";

      await signOut(auth);

    }

  }

});


/* LOAD ORDERS */

async function loadOrders() {

  ordersDiv.textContent = "Loading orders...";

  try {

    const q = query(
      collection(db, "orders"),
      orderBy("createdAt", "desc")
    );

    const snapshot = await getDocs(q);

    if (snapshot.empty) {

      ordersDiv.textContent = "No orders yet.";
      return;

    }

    ordersDiv.innerHTML = "";

    snapshot.forEach(orderDoc => {

      const order = orderDoc.data();

      const card = document.createElement("div");
      card.className = "order";

      const title = document.createElement("h3");
      title.textContent = order.productName || "Product";

      const details = document.createElement("p");

      details.textContent =
        `Customer: ${order.name || ""}\n` +
        `Phone: ${order.phone || ""}\n` +
        `Address: ${order.address || ""}\n` +
        `City: ${order.city || ""}\n` +
        `Size: ${order.size || ""}\n` +
        `Quantity: ${order.quantity || ""}\n` +
        `Total: Rs. ${order.total || 0}\n` +
        `Status: ${order.status || "new"}`;

      details.style.whiteSpace = "pre-line";

      const select = document.createElement("select");

      ["new", "confirmed", "delivered", "cancelled"].forEach(status => {

        const option = document.createElement("option");

        option.value = status;
        option.textContent = status;

        select.appendChild(option);

      });

      select.value = order.status || "new";

      const save = document.createElement("button");

      save.textContent = "Update Status";

      save.onclick = async () => {

        try {

          await updateDoc(
            doc(db, "orders", orderDoc.id),
            { status: select.value }
          );

          alert("Order status updated!");

          await loadOrders();

        } catch (error) {

          alert("Could not update order.");

          console.error(error);

        }

      };

      card.append(title, details, select, save);

      ordersDiv.appendChild(card);

    });

  } catch (error) {

    ordersDiv.textContent = "Could not load orders.";

    console.error(error);

  }

}


/* REFRESH */

document.getElementById("refreshBtn").onclick = loadOrders;


/* LOGOUT */

document.getElementById("logoutBtn").onclick = () => {

  signOut(auth);

};