/* ==========================================================================
   1. DARK MODE LOGIC
   ========================================================================== */
const darkBtn = document.getElementById("darkBtn");

/* LOAD SAAT HALAMAN DIBUKA */
window.addEventListener("load", () => {
  /* DARK MODE STATE */
  if (localStorage.getItem("darkMode") === "on") {
    document.body.classList.add("dark");
  }

  /* USER LOGIN STATE */
  tampilkanUser();
  
  /* CART INITIAL LOAD */
  console.log("CART LOADED:", cart);
  tampilkanKeranjang();
  tampilkanRincian();
  hitungTotal();
});

/* TOGGLE DARK MODE */
if (darkBtn) {
  darkBtn.onclick = () => {
    document.body.classList.toggle("dark");
    if (document.body.classList.contains("dark")) {
      localStorage.setItem("darkMode", "on");
    } else {
      localStorage.setItem("darkMode", "off");
    }
  };
}


/* ==========================================================================
   2. CART GLOBAL DATA & COUNT
   ========================================================================== */
let cart = JSON.parse(localStorage.getItem("cart")) || [];
let diskonKoin = 0;

function updateCartCount() {
  const cartCount = document.getElementById("cartCount");
  if (cartCount) {
    cartCount.innerText = cart.length;
  }
}


/* ==========================================================================
   3. ADD TO CART LOGIC
   ========================================================================== */
const addButtons = document.querySelectorAll(".add-cart");

addButtons.forEach((btn) => {
  btn.onclick = () => {
    const card = btn.parentElement;
    const nama = card.querySelector("h3").innerText;
    const harga = card.querySelector("p").innerText;

    /* AMBIL UKURAN */
    const ukuranSelect = card.querySelector(".size-select");
    if (!ukuranSelect) return;
    const ukuran = ukuranSelect.value;

    /* VALIDASI UKURAN */
    if (ukuran === "Pilih Ukuran" || ukuran === "") {
      alert("Pilih ukuran dulu!");
      return;
    }

    /* SIMPAN KE CART */
    const produkSama = cart.find(item => item.nama === nama && item.ukuran === ukuran);

    if (produkSama) {
      produkSama.jumlah += 1;
    } else {
      cart.push({
        nama: nama,
        harga: harga,
        ukuran: ukuran,
        jumlah: 1
      });
    }

    // Save ke LocalStorage & Sync UI
    localStorage.setItem("cart", JSON.stringify(cart));
    updateCartCount();
    tampilkanKeranjang();
    tampilkanRincian();
    hitungTotal();

    btn.innerText = "Ditambahkan";
    setTimeout(() => { btn.innerText = "Tambah Keranjang"; }, 2000);
  };
});


/* ==========================================================================
   4. RENDER & CALCULATE CART
   ========================================================================== */
const cartBox = document.getElementById("cartBox");

function tampilkanKeranjang() {
  if (!cartBox) return;
  cartBox.innerHTML = "";

  if (cart.length === 0) {
    cartBox.innerHTML = "<p>Keranjang kosong</p>";
    return;
  }

  cart.forEach((item, index) => {
    cartBox.innerHTML += `
      <div class="cart-item">
        <div>
          <h3>${item.nama}</h3>
          <p>${item.harga}</p>
          <small>Ukuran: ${item.ukuran} (x${item.jumlah || 1})</small>
        </div>
        <button class="delete-btn" onclick="hapusItem(${index})">Hapus</button>
      </div>
    `;
  });
}

function hapusItem(index) {
  cart.splice(index, 1);
  localStorage.setItem("cart", JSON.stringify(cart));
  
  updateCartCount();
  tampilkanKeranjang();
  tampilkanRincian();
  hitungTotal();
}

function hitungTotal() {
  const totalBox = document.getElementById("totalHarga");
  if (!totalBox) return;

  let total = 0;
  cart.forEach((item) => {
    // Regex aman untuk membersihkan semua karakter non-angka (Rp, titik, spasi, dll)
    const angka = Number(String(item.harga).replace(/[^\d]/g, "")) || 0;
    total += angka * (item.jumlah || 1);
  });

  const diskon = Number(diskonKoin || 0);
  let totalAkhir = total - diskon;
  if (totalAkhir < 0) totalAkhir = 0;

  totalBox.innerHTML = "Rp " + totalAkhir.toLocaleString("id-ID");

  console.log("LOG TOTAL - Belanja:", total, "| Diskon:", diskon, "| Akhir:", totalAkhir);
}


/* ==========================================================================
   5. RINCIAN & CHECKOUT LOGIC (WHATSAPP)
   ========================================================================== */
function tampilkanRincian() {
  const list = document.getElementById("listRincian");
  if (!list) return;
  list.innerHTML = "";

  if (cart.length === 0) {
    list.innerHTML = "<p>Keranjang masih kosong</p>";
    return;
  }

  cart.forEach((item) => {
    list.innerHTML += `
      <div class="rincian-item">
        <div>
          <strong>${item.nama}</strong><br>
          <small>Ukuran: ${item.ukuran}</small>
        </div>
        <span>${item.jumlah || 1}x<br>${item.harga}</span>
      </div>
    `;
  });

  hitungTotal();
}

function toggleBukti() {
  const metodeInput = document.getElementById("paymentMethod");
  const buktiInput = document.getElementById("bukti");
  if (!metodeInput || !buktiInput) return;

  const metode = metodeInput.value.toLowerCase();
  if (metode.includes("cod")) {
    buktiInput.style.display = "none";
    buktiInput.value = ""; // reset file input
  } else {
    buktiInput.style.display = "block";
  }
}

function selesaiBayar() {
  if (cart.length === 0) {
    alert("Keranjang masih kosong!");
    return;
  }

  const nama = document.getElementById("nama").value.trim();
  const wa = document.getElementById("wa").value.trim();
  const alamat = document.getElementById("alamat").value.trim();
  const metodeSelect = document.getElementById("paymentMethod");
  const metode = metodeSelect ? metodeSelect.value.toLowerCase() : "cod";
  const bukti = document.getElementById("bukti")?.files[0];
  const waktu = new Date().toLocaleString("id-ID");

  if (nama === "" || wa === "" || alamat === "") {
    alert("Harap lengkapi data checkout!");
    return;
  }

  /* FORMAT DATA PRODUK & HITUNG TOTAL WHATSAPP */
  let daftarProduk = "";
  let totalBelanja = 0;

  cart.forEach((item, index) => {
    daftarProduk += `\n${index + 1}. ${item.nama}\n   Ukuran: ${item.ukuran}\n   Jumlah: ${item.jumlah || 1}\n   Harga: ${item.harga}`;
    
    // Pembersihan harga yang konsisten dengan hitungTotal
    const hargaAngka = Number(String(item.harga).replace(/[^\d]/g, "")) || 0;
    totalBelanja += hargaAngka * (item.jumlah || 1);
  });

  const diskon = Number(diskonKoin || 0);
  let totalAkhir = totalBelanja - diskon;
  if (totalAkhir < 0) totalAkhir = 0;

  /* LOGIC BUKTI PEMBAYARAN */
  let infoBukti = "";
  if (metode.includes("qris") || metode.includes("transfer")) {
    infoBukti = bukti ? "Bukti transfer sudah diupload (cek manual di web admin)" : "Bukti transfer BELUM diupload";
  } else if (metode.includes("cod")) {
    infoBukti = "Pembayaran COD (Bayar di tempat)";
  }

  /* STRUKTUR TEXT WHATSAPP */
  const pesan = `*PESANAN BARU*

*Data Pelanggan:*
Nama: ${nama}
WhatsApp: ${wa}
Alamat: ${alamat}

*Produk Yang Dibeli:*${daftarProduk}

----------------------------------
*Subtotal:* Rp ${totalBelanja.toLocaleString("id-ID")}
*Diskon Koin:* Rp ${diskon.toLocaleString("id-ID")}
*Total Bayar:* Rp ${totalAkhir.toLocaleString("id-ID")}
----------------------------------
*Metode Pembayaran:* ${metode.toUpperCase()}
*Keterangan:* ${infoBukti}

*Waktu Transaksi:* ${waktu}`;

  const nomorAdmin = "62895422953136";
  const url = `https://wa.me/${nomorAdmin}?text=${encodeURIComponent(pesan)}`;

  // Buka WhatsApp
  window.open(url, "_blank");
  alert("Pesanan berhasil dikirim ke WhatsApp!");

  /* KONTROL POTONG KOIN */
  if (diskonKoin > 0) {
    let coin = parseInt(localStorage.getItem("coin")) || 0;
    coin -= diskonKoin;
    if (coin < 0) coin = 0;
    localStorage.setItem("coin", coin);
    diskonKoin = 0; // Reset state koin kembali ke nol
  }

  /* RESET KERANJANG TOTAL */
  cart = [];
  localStorage.setItem("cart", JSON.stringify(cart));
  
  // Sinkronisasi ulang UI setelah cart kosong
  updateCartCount();
  tampilkanKeranjang();
  tampilkanRincian();
  hitungTotal();
  
  const coinCheckout = document.getElementById("coinCheckout");
  if (coinCheckout) {
    coinCheckout.innerText = parseInt(localStorage.getItem("coin")) || 0;
  }
}


/* ==========================================================================
   6. USER MANAGEMENT (LOGIN / LOGOUT)
   ========================================================================== */
function login() {
  const gmail = document.getElementById("gmail").value.trim();
  const nomor = document.getElementById("nomor").value.trim();
  const alamat = document.getElementById("alamat").value.trim();
  const password = document.getElementById("password").value.trim();

  if (!gmail || !nomor || !alamat || !password) {
    alert("Isi semua data dulu!");
    return;
  }

  const user = {
    gmail: gmail,
    nomor: nomor,
    alamat: alamat,
    password: password
  };

  localStorage.setItem("user", JSON.stringify(user));
  tampilkanUser();
}

function tampilkanUser() {
  const user = JSON.parse(localStorage.getItem("user"));
  if (!user) return;

  const emailDisplay = document.getElementById("emailDisplay");
  const nomorDisplay = document.getElementById("nomorDisplay");
  const alamatDisplay = document.getElementById("alamatDisplay");
  const loginForm = document.getElementById("loginForm");
  const logoutBtn = document.getElementById("logoutBtn");

  if (emailDisplay) emailDisplay.innerText = user.gmail;
  if (nomorDisplay) nomorDisplay.innerText = user.nomor;
  if (alamatDisplay) alamatDisplay.innerText = user.alamat;
  
  if (loginForm) loginForm.classList.add("hidden");
  if (logoutBtn) logoutBtn.classList.remove("hidden");
}

function logout() {
  localStorage.removeItem("user");
  location.reload();
}


/* ==========================================================================
   7. COIN SYSTEM & ADMIN CUSTOM PRODUCT DISPLAY
   ========================================================================== */
const produkAdmin = document.getElementById("produkAdmin");

if (produkAdmin) {
  const dataProduk = JSON.parse(localStorage.getItem("produk")) || [];
  dataProduk.forEach((item) => {
    produkAdmin.innerHTML += `
      <div class="card">
        <img src="${item.foto}" alt="${item.nama}">
        <h3>${item.nama}</h3>
        <p>${item.harga}</p>
        <select class="size-select">
          <option>Pilih Ukuran</option>
          <option>S</option>
          <option>M</option>
          <option>L</option>
          <option>XL</option>
        </select>
        <button class="add-cart">Tambah Keranjang</button>
      </div>
    `;
  });
}

function gunakanKoin() {
  const coin = parseInt(localStorage.getItem("coin")) || 0;
  if (coin <= 0) {
    alert("Koin tidak tersedia atau bernilai 0");
    return;
  }

  diskonKoin = coin;
  alert("Diskon digunakan sebesar Rp " + diskonKoin.toLocaleString("id-ID"));
  hitungTotal();
}

const coinCheckout = document.getElementById("coinCheckout");
if (coinCheckout) {
  coinCheckout.innerText = parseInt(localStorage.getItem("coin")) || 0;
}