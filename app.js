const API_URL = "http://localhost:8000/api";
let authToken = localStorage.getItem("findit_token");
let userData = JSON.parse(localStorage.getItem("findit_user"));

$(document).ready(function () {
  checkAuthStatus();
  loadItems();

  // Mencegah refresh otomatis pada form apa pun di halaman
  $(document).on("submit", "form", function (e) {
    e.preventDefault();
  });

  // Fitur Search realtime
  $("#search-input").on("keyup", function (e) {
    e.preventDefault();
    loadItems();
  });
});

function checkAuthStatus() {
  if (authToken && userData) {
    let namaPanggilan = userData.name.split(" ")[0];
    $("#btn-login").html(
      `<i class="ph-bold ph-user-circle"></i> Halo, ${namaPanggilan}`,
    );
    $("#btn-login")
      .removeClass("bg-lilac-100 text-lilac-600")
      .addClass("bg-lilac-500 text-white");
    $("#btn-lapor").show();

    // Atur event klik untuk menu user
    $("#btn-login")
      .off("click")
      .on("click", function (e) {
        e.preventDefault();
        showUserMenu();
      });
  } else {
    $("#btn-login").html(`<i class="ph-bold ph-sign-in"></i> Masuk`);
    $("#btn-login")
      .removeClass("bg-lilac-500 text-white")
      .addClass("bg-lilac-100 text-lilac-600");
    $("#btn-lapor").hide();

    // Atur event klik untuk form login
    $("#btn-login")
      .off("click")
      .on("click", function (e) {
        e.preventDefault();
        showLoginModal();
      });
  }
}

// Modal Login
function showLoginModal() {
  Swal.fire({
    title: "Masuk FindIt 🌸",
    html: `
            <form id="swal-login-form" onsubmit="event.preventDefault();" class="text-left space-y-4">
                <input type="email" id="login-email" class="w-full px-4 py-3 border border-lilac-200 rounded-xl focus:outline-none focus:border-lilac-500" placeholder="Email kamu..." required>
                <input type="password" id="login-password" class="w-full px-4 py-3 border border-lilac-200 rounded-xl focus:outline-none focus:border-lilac-500" placeholder="Password rahasia..." required>
                <p class="text-sm text-slate-500 mt-2">Belum punya akun? <a href="#" onclick="Swal.close(); setTimeout(showRegisterModal, 300);" class="text-lilac-500 font-bold hover:underline">Daftar yuk!</a></p>
            </form>
        `,
    confirmButtonText: "Masuk ✨",
    confirmButtonColor: "#a855f7",
    showCancelButton: true,
    cancelButtonText: "Batal",
    preConfirm: () => {
      const email = document.getElementById("login-email").value;
      const password = document.getElementById("login-password").value;
      if (!email || !password) {
        Swal.showValidationMessage("Tolong isi email dan passwordnya ya 🥺");
        return false;
      }
      return { email, password };
    },
  }).then((result) => {
    if (result.isConfirmed) {
      prosesLogin(result.value.email, result.value.password);
    }
  });
}

// Modal Register
function showRegisterModal() {
  Swal.fire({
    title: "Daftar Member 🎀",
    html: `
            <form id="swal-register-form" onsubmit="event.preventDefault();" class="text-left space-y-4">
                <input type="text" id="reg-name" class="w-full px-4 py-3 border border-lilac-200 rounded-xl focus:outline-none focus:border-lilac-500" placeholder="Nama panggilan..." required>
                <input type="email" id="reg-email" class="w-full px-4 py-3 border border-lilac-200 rounded-xl focus:outline-none focus:border-lilac-500" placeholder="Email aktif..." required>
                <input type="password" id="reg-password" class="w-full px-4 py-3 border border-lilac-200 rounded-xl focus:outline-none focus:border-lilac-500" placeholder="Password (min 6 huruf)..." required>
                <p class="text-sm text-slate-500 mt-2">Sudah ada akun? <a href="#" onclick="Swal.close(); setTimeout(showLoginModal, 300);" class="text-lilac-500 font-bold hover:underline">Masuk aja!</a></p>
            </form>
        `,
    confirmButtonText: "Daftar Sekarang 💖",
    confirmButtonColor: "#a855f7",
    showCancelButton: true,
    cancelButtonText: "Batal",
    preConfirm: () => {
      const name = document.getElementById("reg-name").value;
      const email = document.getElementById("reg-email").value;
      const password = document.getElementById("reg-password").value;
      if (!name || !email || !password) {
        Swal.showValidationMessage("Semua kolom harus diisi ya cantikk 🎀");
        return false;
      }
      return { name, email, password };
    },
  }).then((result) => {
    if (result.isConfirmed) {
      prosesRegister(
        result.value.name,
        result.value.email,
        result.value.password,
      );
    }
  });
}

// Proses AJAX Login
function prosesLogin(email, password) {
  Swal.fire({
    title: "Mengecek data...",
    allowOutsideClick: false,
    didOpen: () => {
      Swal.showLoading();
    },
  });
  $.ajax({
    url: API_URL + "/login",
    type: "POST",
    data: { email: email, password: password },
    success: function (res) {
      authToken = res.data.token;
      userData = res.data.user;
      localStorage.setItem("findit_token", authToken);
      localStorage.setItem("findit_user", JSON.stringify(userData));
      checkAuthStatus();
      Swal.fire({
        icon: "success",
        title: "Berhasil!",
        text: res.message,
        confirmButtonColor: "#a855f7",
      });
    },
    error: function (xhr) {
      let msg = xhr.responseJSON
        ? xhr.responseJSON.message
        : "Login gagal. Periksa kembali email dan password 🥺";
      Swal.fire({
        icon: "error",
        title: "Ups!",
        text: msg,
        confirmButtonColor: "#f43f5e",
      });
    },
  });
}

// Proses AJAX Register
function prosesRegister(name, email, password) {
  Swal.fire({
    title: "Mendaftarkan...",
    allowOutsideClick: false,
    didOpen: () => {
      Swal.showLoading();
    },
  });
  $.ajax({
    url: API_URL + "/register",
    type: "POST",
    data: { name: name, email: email, password: password },
    success: function (res) {
      authToken = res.data.token;
      userData = res.data.user;
      localStorage.setItem("findit_token", authToken);
      localStorage.setItem("findit_user", JSON.stringify(userData));
      checkAuthStatus();
      Swal.fire({
        icon: "success",
        title: "Hore!",
        text: res.message,
        confirmButtonColor: "#a855f7",
      });
    },
    error: function (xhr) {
      let msg = xhr.responseJSON
        ? xhr.responseJSON.message
        : "Pendaftaran gagal 🥺";
      Swal.fire({
        icon: "error",
        title: "Ups!",
        text: msg,
        confirmButtonColor: "#f43f5e",
      });
    },
  });
}

// Menu User (Setelah Login)
function showUserMenu() {
  let adminBtn =
    userData.role === "admin"
      ? `<button onclick="window.location.href='admin.html'" class="w-full bg-lilac-100 text-lilac-700 py-3 rounded-xl font-bold mb-3 border border-lilac-200">👑 Ruang Admin</button>`
      : "";
  Swal.fire({
    title: `Halo, ${userData.name}! 🌸`,
    html: `
            <div class="mt-4">
                ${adminBtn}
                <button onclick="prosesLogout()" class="w-full bg-peach-50 text-peach-500 hover:bg-peach-100 py-3 rounded-xl font-bold border border-peach-200 transition-colors">🚪 Keluar (Logout)</button>
            </div>
        `,
    showConfirmButton: false,
    showCloseButton: true,
  });
}

// Proses Logout
function prosesLogout() {
  Swal.fire({
    title: "Keluar...",
    allowOutsideClick: false,
    didOpen: () => {
      Swal.showLoading();
    },
  });
  $.ajax({
    url: API_URL + "/logout",
    type: "POST",
    headers: { Authorization: "Bearer " + authToken },
    success: function () {
      localStorage.removeItem("findit_token");
      localStorage.removeItem("findit_user");
      authToken = null;
      userData = null;
      checkAuthStatus();
      Swal.fire({
        icon: "success",
        title: "Dadahh!",
        text: "Sampai jumpa lagi 🎀",
        confirmButtonColor: "#a855f7",
      });
    },
    error: function () {
      // Hapus lokal data jika error dari server
      localStorage.removeItem("findit_token");
      localStorage.removeItem("findit_user");
      authToken = null;
      userData = null;
      checkAuthStatus();
      Swal.fire({
        icon: "success",
        title: "Dadahh!",
        text: "Sampai jumpa lagi 🎀",
        confirmButtonColor: "#a855f7",
      });
    },
  });
}

// Filter Pencarian Tipe (Semua/Kehilangan/Ditemukan)
let currentFilter = "";
function filterTipe(tipe, el) {
  currentFilter = tipe;
  $(".filter-btn")
    .removeClass("bg-lilac-500 text-white")
    .addClass("bg-white text-slate-600");
  $(el)
    .removeClass("bg-white text-slate-600")
    .addClass("bg-lilac-500 text-white");
  loadItems();
}

// Menampilkan Data Barang
function loadItems() {
  let search = $("#search-input").val() || "";
  $("#items-container").html(
    '<div class="col-span-full py-12 text-center text-lilac-400"><i class="ph-bold ph-spinner animate-spin text-4xl mb-2"></i><p>Mencari barang...</p></div>',
  );

  $.ajax({
    url: API_URL + "/items",
    type: "GET",
    data: { search: search, tipe: currentFilter },
    success: function (res) {
      let items = res.data;
      let html = "";

      if (items.length === 0) {
        html =
          '<div class="col-span-full py-12 text-center text-slate-400"><i class="ph-fill ph-empty text-6xl mb-3 text-lilac-200"></i><p class="font-bold">Wah, madingnya kosong!</p><p class="text-sm">Tidak ada barang yang ditemukan.</p></div>';
      } else {
        $.each(items, function (i, item) {
          let tipeBadge =
            item.tipe === "kehilangan"
              ? '<span class="bg-peach-100 text-peach-500 px-3 py-1 rounded-full text-xs font-bold shadow-sm">Hilang</span>'
              : '<span class="bg-lilac-100 text-lilac-600 px-3 py-1 rounded-full text-xs font-bold shadow-sm">Nemu</span>';
          let statusBar =
            item.status === "selesai"
              ? '<div class="absolute inset-0 bg-white/60 backdrop-blur-[2px] z-10 flex items-center justify-center rounded-3xl"><div class="bg-green-500 text-white px-4 py-2 rounded-xl font-bold transform -rotate-12 shadow-lg"><i class="ph-bold ph-check"></i> SUDAH KETEMU</div></div>'
              : "";
          let imageUrl = item.foto_url
            ? item.foto_url
            : "https://placehold.co/400x300/f3e8ff/a855f7?text=No+Photo";

          html += `
                        <div class="bg-white rounded-3xl p-4 shadow-sm border border-lilac-50 hover:shadow-xl transition-all relative flex flex-col h-full">
                            ${statusBar}
                            <div class="relative h-48 rounded-2xl overflow-hidden mb-4 bg-slate-100 shrink-0">
                                <img src="${imageUrl}" class="w-full h-full object-cover">
                                <div class="absolute top-3 left-3">${tipeBadge}</div>
                            </div>
                            <h3 class="font-bold text-lg text-slate-800 mb-1 line-clamp-1">${item.nama_barang}</h3>
                            <p class="text-sm text-slate-500 mb-3 line-clamp-1"><i class="ph-fill ph-map-pin"></i> ${item.lokasi}</p>
                            <p class="text-sm text-slate-600 line-clamp-2 mb-4 flex-grow">${item.deskripsi}</p>
                            <div class="flex items-center gap-2 pt-4 border-t border-lilac-50 mt-auto">
                                <div class="w-8 h-8 rounded-full bg-lilac-100 flex items-center justify-center text-lilac-600 font-bold text-xs">${item.user.name.charAt(0)}</div>
                                <span class="text-xs font-medium text-slate-500">${item.user.name}</span>
                            </div>
                        </div>
                    `;
        });
      }
      $("#items-container").html(html);
    },
    error: function () {
      $("#items-container").html(
        '<div class="col-span-full py-12 text-center text-red-400"><i class="ph-fill ph-warning-circle text-4xl mb-2"></i><p>Gagal menghubungi server 🥺</p></div>',
      );
    },
  });
}

// Modal Form Lapor Barang
function showLaporModal() {
  if (!authToken) {
    Swal.fire({
      title: "Eits!",
      text: "Login dulu ya buat bikin laporan 🌸",
      icon: "warning",
      confirmButtonColor: "#a855f7",
    });
    return;
  }

  Swal.fire({
    title: "Lapor Barang 📝",
    html: `
            <form id="swal-lapor-form" onsubmit="event.preventDefault();" class="text-left space-y-3">
                <select id="lap-tipe" class="w-full px-4 py-3 border border-lilac-200 rounded-xl focus:outline-none focus:border-lilac-500">
                    <option value="kehilangan">Aku Kehilangan Barang</option>
                    <option value="ditemukan">Aku Menemukan Barang</option>
                </select>
                <input type="text" id="lap-nama" class="w-full px-4 py-3 border border-lilac-200 rounded-xl focus:outline-none focus:border-lilac-500" placeholder="Nama Barang (Misal: Kucing Persia)" required>
                <textarea id="lap-deskripsi" class="w-full px-4 py-3 border border-lilac-200 rounded-xl focus:outline-none focus:border-lilac-500" placeholder="Deskripsi/Ciri-ciri..." required></textarea>
                <input type="text" id="lap-lokasi" class="w-full px-4 py-3 border border-lilac-200 rounded-xl focus:outline-none focus:border-lilac-500" placeholder="Lokasi Terakhir..." required>
                <input type="date" id="lap-tanggal" class="w-full px-4 py-3 border border-lilac-200 rounded-xl focus:outline-none focus:border-lilac-500" required>
                <div class="mt-2">
                    <label class="block text-xs text-slate-500 font-bold mb-1">Foto Barang (Opsional)</label>
                    <input type="file" id="lap-foto" accept="image/*" class="w-full px-4 py-2 border border-lilac-200 rounded-xl text-sm file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-bold file:bg-lilac-50 file:text-lilac-600">
                </div>
            </form>
        `,
    confirmButtonText: "Kirim Laporan ✨",
    confirmButtonColor: "#a855f7",
    showCancelButton: true,
    cancelButtonText: "Batal",
    preConfirm: () => {
      const tipe = document.getElementById("lap-tipe").value;
      const nama_barang = document.getElementById("lap-nama").value;
      const deskripsi = document.getElementById("lap-deskripsi").value;
      const lokasi = document.getElementById("lap-lokasi").value;
      const tanggal = document.getElementById("lap-tanggal").value;
      const foto = document.getElementById("lap-foto").files[0];

      if (!nama_barang || !deskripsi || !lokasi || !tanggal) {
        Swal.showValidationMessage("Lengkapi datanya dulu ya! 🥺");
        return false;
      }

      let formData = new FormData();
      formData.append("tipe", tipe);
      formData.append("nama_barang", nama_barang);
      formData.append("deskripsi", deskripsi);
      formData.append("lokasi", lokasi);
      formData.append("tanggal", tanggal);
      if (foto) formData.append("foto", foto);

      return formData;
    },
  }).then((result) => {
    if (result.isConfirmed) {
      prosesLapor(result.value);
    }
  });
}

function prosesLapor(formData) {
  Swal.fire({
    title: "Menyimpan...",
    allowOutsideClick: false,
    didOpen: () => {
      Swal.showLoading();
    },
  });
  $.ajax({
    url: API_URL + "/items",
    type: "POST",
    headers: { Authorization: "Bearer " + authToken },
    data: formData,
    processData: false,
    contentType: false,
    success: function (res) {
      Swal.fire({
        icon: "success",
        title: "Berhasil!",
        text: res.message,
        confirmButtonColor: "#a855f7",
      });
      loadItems(); // Refresh mading
    },
    error: function (xhr) {
      let msg = xhr.responseJSON
        ? xhr.responseJSON.message
        : "Periksa kembali data laporanmu.";
      Swal.fire({
        icon: "error",
        title: "Gagal 🥺",
        text: msg,
        confirmButtonColor: "#f43f5e",
      });
    },
  });
}
