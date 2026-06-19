// FIREBASE IMPORT
import { initializeApp }
from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

import {
  getDatabase,
  ref,
  push,
  onValue
}
from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

/* =========================
   FIREBASE CONFIG
========================= */

const firebaseConfig = {

  apiKey: "AIzaSyDEgSOIiFfIryXa0JMBQV7A3m2KtmLYn9M",

  authDomain: "cainly.firebaseapp.com",

  databaseURL:
  "https://cainly-default-rtdb.asia-southeast1.firebasedatabase.app",

  projectId: "cainly",

  storageBucket:
  "cainly.firebasestorage.app",

  messagingSenderId:
  "91065866462",

  appId:
  "1:91065866462:web:80d6abcde7c1d4c2010a4f",

  measurementId:
  "G-BKQP0ZN7W1"

};

/* =========================
   INIT FIREBASE
========================= */

const app =
initializeApp(firebaseConfig);

const db =
getDatabase(app);

/* =========================
   TAMBAH PRODUK
========================= */

window.tambahProduk =
function(){

  const nama =
  document.getElementById(
    "namaProduk"
  ).value;

  const harga =
  document.getElementById(
    "hargaProduk"
  ).value;

  const gambar =
  document.getElementById(
    "gambarProduk"
  ).value;

  if(
    nama === "" ||
    harga === "" ||
    gambar === ""
  ){

    alert("Isi semua data!");
    return;

  }

  push(ref(db,"produk"),{

    nama:nama,
    harga:harga,
    gambar:gambar

  });

  alert(
    "Produk berhasil ditambahkan!"
  );

}

/* =========================
   TAMPILKAN PRODUK
========================= */

const produkBox =
document.getElementById(
  "produkAdmin"
);

if(produkBox){

  onValue(
    ref(db,"produk"),

    (snapshot)=>{

      produkBox.innerHTML = "";

      snapshot.forEach((child)=>{

        const data =
        child.val();

        produkBox.innerHTML += `

        <div class="card">

          <img src="${data.gambar}">

          <h3>${data.nama}</h3>

          <p>
            Rp ${parseInt(data.harga)
            .toLocaleString("id-ID")}
          </p>

          <select class="size-select">

            <option>
              Pilih Ukuran
            </option>

            <option>S</option>

            <option>M</option>

            <option>L</option>

            <option>XL</option>

          </select>

          <button class="add-cart">

            Tambah Keranjang

          </button>

        </div>

        `;

      });

    }

  );

}
window.hapusProduk =
function(key){

  if(confirm("Hapus produk ini?")){

    remove(
      ref(db,"produk/" + key)
    );

    alert("Produk berhasil dihapus!");

  }

}

window.editProduk =
function(key,nama,harga,gambar){

  const namaBaru =
  prompt("Edit nama produk",nama);

  const hargaBaru =
  prompt("Edit harga produk",harga);

  const gambarBaru =
  prompt("Edit gambar produk",gambar);

  if(
    namaBaru &&
    hargaBaru &&
    gambarBaru
  ){

    update(
      ref(db,"produk/" + key),
      {

        nama:namaBaru,
        harga:hargaBaru,
        gambar:gambarBaru

      }
    );

    alert("Produk berhasil diupdate!");

  }

}