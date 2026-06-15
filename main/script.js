// ==========================================
// 1. FUNGSI UNTUK MEMANGGIL KOMPONEN HTML LUAR
// ==========================================
async function loadComponents() {
    try {
        const orderResponse = await fetch('main/components/modal-order.html');
        document.getElementById('modal-order-container').innerHTML = await orderResponse.text();

        const timeResponse = await fetch('main/components/modal-time.html');
        document.getElementById('modal-time-container').innerHTML = await timeResponse.text();

        const dateResponse = await fetch('main/components/modal-date.html');
        document.getElementById('modal-date-container').innerHTML = await dateResponse.text();

        // SETELAH HTML BERHASIL MASUK, BARU JALANKAN LOGIKA TOMBOLNYA
        initializeEvents();

    } catch (error) {
        console.error("Gagal memuat komponen:", error);
    }
}

// ==========================================
// LOGIKA EFEK PEEK-A-BOO (FOTO PIZZA KARTU)
// ==========================================
window.tampilkanFotoPenuh = function(elemenWadah) {
    // 1. Togle class 'active' untuk CSS (penting untuk efek haze)
    elemenWadah.classList.toggle('active');

    // 2. Gunakan Anime.js untuk animasi max-height yang mulus
    const targetHeight = elemenWadah.classList.contains('active') ? elemenWadah.scrollHeight : 120; // 120px adalah tinggi peek-a-boo awal

    anime({
        targets: elemenWadah,
        maxHeight: [elemenWadah.clientHeight, targetHeight], // Menggunakan clientHeight untuk tinggi saat ini
        duration: 400, // Durasi dalam ms
        easing: 'easeInOutQuad' // Jenis kurva animasi
    });
};
// ==========================================
// LOGIKA HAMBURGER MENU (SIDEBAR)
// ==========================================
window.toggleMenu = function() {
    const sidebar = document.getElementById("sidebarMenu");
    sidebar.classList.toggle("active"); // Tambah/hapus class 'active' untuk efek slide
};

// ==========================================
// 2. LOGIKA PINDAH TAB (Harus Global)
// ==========================================
window.openTab = function(tabName, btnElement) {
    const contents = document.querySelectorAll('.tab-content');
    contents.forEach(content => content.style.display = 'none');

    const buttons = document.querySelectorAll('.tab-btn');
    buttons.forEach(btn => btn.classList.remove('active'));

    document.getElementById('tab-' + tabName).style.display = 'block';
    btnElement.classList.add('active');
};

window.openModalWithTab = function(tabName) {
    const modal = document.getElementById("orderModal");
    if (!modal) return; // Cegah error jika modal belum selesai dimuat

    modal.style.display = "flex"; // Buka Pop-up
    
    // Cari tombol tab yang sesuai
    const tabButtons = document.querySelectorAll('.tab-btn');
    let targetBtn = null;
    
    if (tabName === 'delivery') targetBtn = tabButtons[0];
    else if (tabName === 'takeaway') targetBtn = tabButtons[1];
    else if (tabName === 'reservasi') targetBtn = tabButtons[2];

    // Pindah ke tab tersebut
    if (targetBtn) {
        window.openTab(tabName, targetBtn);
    }
};

// ==========================================
// 3. LOGIKA UTAMA (Berjalan setelah HTML dimuat)
// ==========================================
function initializeEvents() {
    
    // ------------------------------------------
    // A. Logika Modal Order Utama
    // ------------------------------------------
    const modal = document.getElementById("orderModal");
    const btnOrder = document.querySelector(".btn-order");
    const closeIcon = document.getElementById("closeIcon");
    const closeBtn = document.getElementById("closeBtn");

    if (btnOrder) {
        btnOrder.addEventListener("click", function (event) {
            event.preventDefault();
            modal.style.display = "flex";
        });
    }

    function closeModal() {
        modal.style.display = "none";
    }

    if (closeIcon) closeIcon.addEventListener("click", closeModal);
    if (closeBtn) closeBtn.addEventListener("click", closeModal);
    window.addEventListener("click", function (event) {
        if (event.target === modal) closeModal();
    });

    // === FUNGSI BARU: Buka Modal & Langsung Pindah Tab ===
    function openModalWithTab(tabName) {
        modal.style.display = "flex"; // 1. Buka Pop-up
        
        // 2. Cari tombol tab yang sesuai untuk diaktifkan
        const tabButtons = document.querySelectorAll('.tab-btn');
        let targetBtn = null;
        
        if (tabName === 'delivery') targetBtn = tabButtons[0];
        else if (tabName === 'takeaway') targetBtn = tabButtons[1];
        else if (tabName === 'reservasi') targetBtn = tabButtons[2];

        // 3. Panggil fungsi ganti tab yang sudah kita buat sebelumnya
        if (targetBtn) {
            window.openTab(tabName, targetBtn);
        }
    }

    // Event Listener untuk Tombol "Order Now" di Navbar (Membuka tab default)
    if (btnOrder) {
        btnOrder.addEventListener("click", function (event) {
            event.preventDefault();
            modal.style.display = "flex"; 
        });
    }

    // Event Listener untuk 3 Kartu Raksasa di Halaman Utama
    const cardDelivery = document.getElementById("card-delivery");
    const cardTakeaway = document.getElementById("card-takeaway");
    const cardReservasi = document.getElementById("card-reservasi");

    if (cardDelivery) {
        cardDelivery.addEventListener("click", function(e) {
            e.preventDefault();
            openModalWithTab('delivery'); // Buka dan arahkan ke tab Delivery
        });
    }

    if (cardTakeaway) {
        cardTakeaway.addEventListener("click", function(e) {
            e.preventDefault();
            openModalWithTab('takeaway'); // Buka dan arahkan ke tab Takeaway
        });
    }
    
    if (cardReservasi) {
        cardReservasi.addEventListener("click", function(e) {
            e.preventDefault();
            openModalWithTab('reservasi'); // Buka dan arahkan ke tab Reservasi
        });
    }

    // ==========================================
// FITUR PETA LOKASI DELIVERY (LEAFLET.JS)
// ==========================================
let map;
let marker;

window.bukaMap = function(event) {
    if (event) event.preventDefault();

    const mapWrapper = document.getElementById('map-wrapper');
    
    // Jika peta sedang sembunyi, tampilkan. Jika tampil, sembunyikan.
    if (mapWrapper.style.display === "none" || mapWrapper.style.display === "") {
        mapWrapper.style.display = "block";

        // Inisialisasi peta hanya sekali agar tidak error
        if (!map) {
            // Titik awal peta difokuskan ke Samarinda
            map = L.map('map').setView([-0.5022, 117.1536], 14);

            // Memanggil gambar peta dari OpenStreetMap
            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                attribution: '&copy; OpenStreetMap contributors'
            }).addTo(map);

            // Membuat Pin Merah (Marker) yang bisa digeser
            marker = L.marker([-0.5022, 117.1536], {draggable: true}).addTo(map);

            // Saat pin selesai digeser, ambil alamatnya
            marker.on('dragend', function() {
                const position = marker.getLatLng();
                dapatkanAlamat(position.lat, position.lng);
            });

            // Saat area peta lain diklik, pindahkan pin ke situ lalu ambil alamatnya
            map.on('click', function(e) {
                marker.setLatLng(e.latlng);
                dapatkanAlamat(e.latlng.lat, e.latlng.lng);
            });
        } 
        
        // Memaksa peta me-refresh ukurannya saat baru dimunculkan
        setTimeout(function(){ map.invalidateSize(); }, 100);
        
    } else {
        mapWrapper.style.display = "none";
    }
};

// Fungsi untuk menerjemahkan Koordinat menjadi Teks Alamat
function dapatkanAlamat(lat, lng) {
    const inputLokasi = document.getElementById("input-lokasi");
    inputLokasi.value = "Mencari alamat..."; // Teks loading sementara

    // Menggunakan API gratis dari Nominatim OpenStreetMap
    fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`)
        .then(response => response.json())
        .then(data => {
            if (data && data.display_name) {
                // Masukkan nama jalan yang didapat ke dalam input text
                inputLokasi.value = data.display_name;
            } else {
                inputLokasi.value = "Alamat tidak ditemukan, silakan ketik manual.";
            }
        })
        .catch(error => {
            console.error("Error mencari alamat:", error);
            inputLokasi.value = `${lat}, ${lng}`; // Jika gagal, masukkan saja angka koordinatnya
        });
}


window.ambilLokasiSaatIni = function(event) {
    if (event) event.preventDefault();
    
    const inputLokasi = document.getElementById("input-lokasi");

    // 1. Cek apakah browser mendukung Geolocation
    if (!navigator.geolocation) {
        alert("Maaf, browser kamu tidak mendukung fitur lokasi.");
        return;
    }

    inputLokasi.value = "Mencari koordinat GPS...";

    // 2. Minta izin dan ambil posisi user
    navigator.geolocation.getCurrentPosition(
        (position) => {
            const lat = position.coords.latitude;
            const lng = position.coords.longitude;

            // 3. Masukkan ke input dan arahkan ke fungsi Reverse Geocoding yang sudah ada
            dapatkanAlamat(lat, lng);

            // 4. Opsional: Update posisi marker di peta jika peta sedang terbuka
            if (map && marker) {
                const pos = [lat, lng];
                map.setView(pos, 16);
                marker.setLatLng(pos);
                document.getElementById('map-wrapper').style.display = "block";
                setTimeout(() => { map.invalidateSize(); }, 100);
            }
        },
        (error) => {
            // Jika user menolak izin lokasi atau sinyal GPS buruk
            alert("Gagal mengambil lokasi. Pastikan izin lokasi aktif.");
            inputLokasi.value = "";
        }
    );
};

    // ------------------------------------------
    // B. Logika Pop-up Jam Custom Bergaya Scroll
    // ------------------------------------------
    const timeModal = document.getElementById("customTimeModal");
    let currentTargetInput = null;

    function initScrollTimePicker() {
        const hourList = document.getElementById("hourList");
        const minuteList = document.getElementById("minuteList");
        if (!hourList || !minuteList) return; 

        // Generate Angka Jam (08 sampai 22)
        let hoursHTML = '';
        for (let h = 8; h <= 22; h++) {
            let hour = h.toString().padStart(2, '0');
            hoursHTML += `<div class="time-item" data-val="${hour}">${hour}</div>`;
        }
        hourList.innerHTML = hoursHTML;

        // Generate Angka Menit (Looping / Infinite Scroll)
        let minutesHTML = '';
        const mins = ['00', '15', '30', '45'];
        const repeatCount = 50; 

        for (let i = 0; i < repeatCount; i++) {
            mins.forEach(m => {
                minutesHTML += `<div class="time-item" data-val="${m}">${m}</div>`;
            });
        }
        minuteList.innerHTML = minutesHTML;

        const middleIndex = Math.floor(repeatCount / 2) * mins.length; 
        const itemHeight = 40; 
        minuteList.scrollTop = middleIndex * itemHeight;

        function updateSelected(column) {
            const items = column.querySelectorAll('.time-item');
            let index = Math.round(column.scrollTop / itemHeight);
            
            if (index < 0) index = 0;
            if (index >= items.length) index = items.length - 1;

            items.forEach(i => i.classList.remove('selected'));
            if (items[index]) items[index].classList.add('selected');
        }

        hourList.addEventListener('scroll', () => updateSelected(hourList));
        minuteList.addEventListener('scroll', () => updateSelected(minuteList));

        setTimeout(() => {
            updateSelected(hourList);
            updateSelected(minuteList);
        }, 100);
    }

    initScrollTimePicker();
    
    const timeTriggers = document.querySelectorAll('.time-trigger');
    timeTriggers.forEach(trigger => {
        trigger.addEventListener('click', function() {
            currentTargetInput = this;
            timeModal.style.display = "flex";
        });
    });

    const doneTimeBtn = document.getElementById("doneTime");
    if (doneTimeBtn) {
        doneTimeBtn.addEventListener("click", function() {
            const hourSelected = document.querySelector('#hourList .time-item.selected');
            const minuteSelected = document.querySelector('#minuteList .time-item.selected');
            if (hourSelected && minuteSelected && currentTargetInput) {
                currentTargetInput.value = `${hourSelected.innerText}:${minuteSelected.innerText}`;
            }
            timeModal.style.display = "none";
        });
    }

    const resetTimeBtn = document.getElementById("resetTime");
    if (resetTimeBtn) {
        resetTimeBtn.addEventListener("click", function() {
            if (currentTargetInput) currentTargetInput.value = "";
            document.getElementById("hourList").scrollTop = 0;
            timeModal.style.display = "none";
        });
    }

    // ------------------------------------------
    // C. Logika Pop-up Kalender Custom
    // ------------------------------------------
    const dateModal = document.getElementById("customDateModal");
    let currentTargetDateInput = null;
    let currentDateDisplay = new Date(); // Menyimpan bulan/tahun yang sedang dilihat di kalender
    let selectedDate = null; // Menyimpan tanggal yang dipilih user

    function renderCalendar(date) {
        const grid = document.getElementById("calendarGrid");
        const monthYear = document.getElementById("monthYearDisplay");
        if(!grid) return; // Mencegah error jika HTML belum dimuat

        grid.innerHTML = "";
        const year = date.getFullYear();
        const month = date.getMonth();

        const namaBulan = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
        monthYear.innerText = `${namaBulan[month]} ${year}`;

        const firstDay = new Date(year, month, 1).getDay(); // Cari tahu tanggal 1 jatuh di hari apa
        const daysInMonth = new Date(year, month + 1, 0).getDate(); // Cari tahu jumlah hari di bulan ini

        // Buat kotak kosong untuk menutupi hari sebelum tanggal 1
        for (let i = 0; i < firstDay; i++) {
            grid.innerHTML += `<div class="calendar-day empty"></div>`;
        }

        // Isi tanggal
        const today = new Date();
        for (let i = 1; i <= daysInMonth; i++) {
            let classes = "calendar-day";
            
            if (i === today.getDate() && month === today.getMonth() && year === today.getFullYear()) {
                classes += " today"; // Tandai hari ini
            }
            if (selectedDate && i === selectedDate.getDate() && month === selectedDate.getMonth() && year === selectedDate.getFullYear()) {
                classes += " selected"; // Tandai tanggal yang diklik
            }
            
            let dayDiv = document.createElement("div");
            dayDiv.className = classes;
            dayDiv.innerText = i;
            
            dayDiv.addEventListener('click', function() {
                document.querySelectorAll('.calendar-day').forEach(d => d.classList.remove('selected'));
                this.classList.add('selected');
                selectedDate = new Date(year, month, i);
            });
            grid.appendChild(dayDiv);
        }
    }

    // Tombol Panah Bulan Sebelumnya/Selanjutnya
    const prevMonthBtn = document.getElementById("prevMonth");
    const nextMonthBtn = document.getElementById("nextMonth");
    if(prevMonthBtn) prevMonthBtn.addEventListener("click", () => {
        currentDateDisplay.setMonth(currentDateDisplay.getMonth() - 1);
        renderCalendar(currentDateDisplay);
    });
    if(nextMonthBtn) nextMonthBtn.addEventListener("click", () => {
        currentDateDisplay.setMonth(currentDateDisplay.getMonth() + 1);
        renderCalendar(currentDateDisplay);
    });

    // Buka Pop-up saat input form diklik
    const dateTriggers = document.querySelectorAll('.date-trigger');
    dateTriggers.forEach(trigger => {
        trigger.addEventListener('click', function() {
            currentTargetDateInput = this;
            renderCalendar(currentDateDisplay);
            dateModal.style.display = "flex";
        });
    });

    // Simpan Tanggal ke Input Text
    const doneDateBtn = document.getElementById("doneDate");
    if(doneDateBtn) doneDateBtn.addEventListener("click", () => {
        if (selectedDate && currentTargetDateInput) {
            let d = selectedDate.getDate().toString().padStart(2, '0');
            let m = (selectedDate.getMonth() + 1).toString().padStart(2, '0');
            let y = selectedDate.getFullYear();
            currentTargetDateInput.value = `${d}/${m}/${y}`;
        }
        dateModal.style.display = "none";
    });

    // Reset Tanggal
    const resetDateBtn = document.getElementById("resetDate");
    if(resetDateBtn) resetDateBtn.addEventListener("click", () => {
        if(currentTargetDateInput) currentTargetDateInput.value = "";
        selectedDate = null;
        renderCalendar(currentDateDisplay);
        dateModal.style.display = "none";
    });

    // Tutup jika klik area gelap
    window.addEventListener("click", function(event) {
        if (event.target === dateModal) {
            dateModal.style.display = "none";
        }
    });

}

// ==========================================
// LOGIKA KERANJANG BELANJA & CHECKOUT WA (Global)
// ==========================================

let cartItems = []; // Menyimpan daftar pesanan

// 1. Fungsi Pembantu untuk Memperbarui Layar (UI)
window.updateCartUI = function() {
    let totalPrice = 0;
    let totalItems = 0;

    // Hitung ulang total harga & total porsi
    cartItems.forEach(item => {
        totalPrice += (item.price * item.qty);
        totalItems += item.qty;
    });

    // Update tulisan di Keranjang Melayang
    document.getElementById("cartItemCount").innerText = `Cart - ${totalItems} Item`;
    document.getElementById("cartTotal").innerText = "Rp " + totalPrice.toLocaleString('id-ID');

    const floatingCart = document.getElementById("floatingCart");
    if (floatingCart) {
        if (totalItems > 0) {
            floatingCart.classList.add("show");
        } else {
            floatingCart.classList.remove("show"); // Sembunyikan jika kosong
            closeCartModal(); // Tutup pop-up jika keranjang kosong
        }
    }

    // Jika Pop-up keranjang sedang terbuka, *refresh* isinya
    const modal = document.getElementById("cartModal");
    if (modal.style.display === "flex") {
        openCartModal(); 
    }
};

// 2. Fungsi Tambah ke Keranjang dari Menu
window.addToCart = function(itemName, itemPrice) {
    // Cek apakah pizza ini sudah ada di keranjang?
    let existingItem = cartItems.find(item => item.name === itemName);
    
    if (existingItem) {
        existingItem.qty++; // Jika ada, tambah jumlahnya
    } else {
        cartItems.push({ name: itemName, price: itemPrice, qty: 1 }); // Jika belum ada, masukkan baru
    }
    
    updateCartUI(); // Perbarui layar
};

// 3. Fungsi Tombol (+) di Keranjang
window.increaseQuantity = function(index) {
    cartItems[index].qty++;
    updateCartUI();
};

// 4. Fungsi Tombol (-) di Keranjang
window.decreaseQuantity = function(index) {
    if (cartItems[index].qty > 1) {
        cartItems[index].qty--; // Kurangi jumlah
    } else {
        cartItems.splice(index, 1); // Hapus item dari daftar jika jumlahnya 0
    }
    updateCartUI();
};

// 5. Fungsi Buka Pop-up Keranjang
window.openCartModal = function() {
    const modal = document.getElementById("cartModal");
    const list = document.getElementById("cartItemsList");
    
    list.innerHTML = ""; 

    if (cartItems.length === 0) {
        list.innerHTML = "<p style='text-align:center; color:#888; margin-top:20px;'>Keranjang masih kosong.</p>";
    } else {
        // Buat baris pesanan beserta tombol + dan -
        cartItems.forEach((item, index) => {
            let itemTotalPrice = item.price * item.qty;
            list.innerHTML += `
                <div class="cart-item">
                    <div class="cart-item-info">
                        <strong>🍕 ${item.name}</strong>
                        <span class="item-price">Rp ${itemTotalPrice.toLocaleString('id-ID')}</span>
                    </div>
                    <div class="cart-qty-controls">
                        <button class="qty-btn" onclick="decreaseQuantity(${index})">-</button>
                        <span class="qty-number">${item.qty}</span>
                        <button class="qty-btn" onclick="increaseQuantity(${index})">+</button>
                    </div>
                </div>
            `;
        });
    }

    // Hitung ulang total untuk di bawah pop-up
    let finalTotal = cartItems.reduce((sum, item) => sum + (item.price * item.qty), 0);
    document.getElementById("cartModalTotal").innerText = "Rp " + finalTotal.toLocaleString('id-ID');
    
    modal.style.display = "flex";
};

window.closeCartModal = function() {
    document.getElementById("cartModal").style.display = "none";
};

// 6. Fungsi Checkout ke WA
// 6. Fungsi Checkout ke WA (VERSI FINAL & DIPERBAIKI)
window.checkoutWhatsApp = function() {
    if (cartItems.length === 0) return alert("Pilih menu dulu ya!");

    // 1. Ambil data detail dari localStorage dengan aman
    const dataString = localStorage.getItem("detailPesananRakyat");
    const savedData = dataString ? JSON.parse(dataString) : null;
    const tipe = savedData?.tipe || "Pesanan Baru";
    
    // 2. Kita gunakan SATU wadah teks utama saja bernama: pesanPenuh
    let pesanPenuh = `Halo Pizza Rakyat, saya mau order *${tipe}*%0A`;

    // Susun info tambahan berdasarkan tipe pesanan
    if (tipe === "Delivery" && savedData) {
        pesanPenuh += `📍 Alamat: ${savedData.alamat}%0A`;
        pesanPenuh += `⏰ Jam Antar: ${savedData.jam}%0A`;
    } 
    else if (tipe === "Takeaway" && savedData) {
        pesanPenuh += `🚗 No. Plat: ${savedData.plat || '-'}%0A`;
        pesanPenuh += `⏰ Jam Ambil: ${savedData.jam}%0A`;
    } 
    else if (tipe === "Reservasi" && savedData) {
        pesanPenuh += `👤 Nama: ${savedData.nama}%0A`;
        pesanPenuh += `📅 Tanggal: ${savedData.tanggal}%0A`;
        pesanPenuh += `👥 Jumlah: ${savedData.orang} Orang%0A`;
        pesanPenuh += `⏰ Jam: ${savedData.jam}%0A`;
    }

    // 3. Susun Daftar Menu Pizza
    pesanPenuh += `%0A*Daftar Pesanan:*%0A`;
    let totalAkhir = 0;
    
    cartItems.forEach((item, index) => {
        let subTotal = item.price * item.qty;
        totalAkhir += subTotal;
        // Sekarang menggunakan variabel pesanPenuh yang benar
        pesanPenuh += `${index + 1}. ${item.name} (${item.qty}x) - Rp ${subTotal.toLocaleString('id-ID')}%0A`;
    });

    // 4. Tambahkan Total Harga
    pesanPenuh += `%0A*Total: Rp ${totalAkhir.toLocaleString('id-ID')}*%0A%0AMohon diproses, terima kasih!`;
    
    // 5. Lempar ke WhatsApp
    window.open(`https://wa.me/62882022638246?text=${pesanPenuh}`, '_blank');
};

// ==========================================
// LOGIKA REDIRECT & SIMPAN TIPE PESANAN
// ==========================================
window.lanjutKePemesanan = function(event) {
    if (event) event.preventDefault();

    // 1. Identifikasi tipe tab yang aktif
    const activeTabBtn = document.querySelector('.tab-btn.active');
    const orderType = activeTabBtn ? activeTabBtn.innerText : "Delivery";

    // Siapkan variabel kosong
    let jam = "", alamat = "", plat = "", tanggal = "", nama = "", orang = "";

    // ==========================================
    // 2. SISTEM VALIDASI SPESIFIK PER TAB
    // ==========================================
    if (orderType === "Delivery") {
        jam = document.getElementById("input-waktu")?.value.trim() || "";
        alamat = document.getElementById("input-lokasi")?.value.trim() || "";

        if (alamat === "" || jam === "") {
            alert("⚠️ Mohon isi Alamat Tujuan dan Waktu Datang terlebih dahulu!");
            return; 
        }
    } 
    else if (orderType === "Takeaway") {
        jam = document.getElementById("input-waktu-ambil")?.value.trim() || "";
        plat = document.getElementById("input-plat")?.value.trim() || ""; // Diambil tapi tidak wajib

        if (jam === "") {
            alert("⚠️ Mohon isi Waktu Ambil terlebih dahulu!");
            return; 
        }
    } 
    else if (orderType === "Reservasi") {
        jam = document.getElementById("input-waktu-reservasi")?.value.trim() || ""; // Pakai ID yang baru!
        tanggal = document.getElementById("input-tanggal")?.value.trim() || "";
        nama = document.getElementById("input-nama")?.value.trim() || "";
        orang = document.getElementById("input-orang")?.value.trim() || "";

        if (nama === "" || tanggal === "" || jam === "" || orang === "") {
            alert("⚠️ Mohon lengkapi Nama, Tanggal, Waktu, dan Jumlah Orang untuk reservasi!");
            return; 
        }
    }

    // ==========================================
    // 3. Jika aman, simpan data dan pindah halaman
    // ==========================================
    const dataPesanan = {
        tipe: orderType,
        jam: jam,
        alamat: alamat,
        plat: plat,
        tanggal: tanggal,
        nama: nama,
        orang: orang
    };

    localStorage.setItem("detailPesananRakyat", JSON.stringify(dataPesanan));
    
    // Pindah ke halaman pemesanan
    window.location.href = "menu-pesanan.html";
};

// ==========================================
// LOGIKA ULASAN BERJALAN (TESTIMONI TICKER)
// ==========================================
document.addEventListener("DOMContentLoaded", function() {
    // Jalankan hanya jika di tampilan HP (lebar < 768px)
    if (window.innerWidth >= 768) return; 
    
    const track = document.getElementById('testiTicker');
    const cards = Array.from(track.children);

    // 1. SIAPKAN LINTASAN TANPA JEDA (Kloning Konten)
    // Kloning setiap kartu agar barisan ulasan menjadi 2x lebih panjang
    cards.forEach(card => {
        const clone = card.cloneNode(true);
        track.appendChild(clone);
    });

    // 2. LOGIKA GERAKAN (ANIMASI)
    const speed = 0.125; // Kecepatan gerakan (pixel per frame). Ubah ke 0.5 untuk lebih lambat.
    let currentX = 0;

    function moveTicker() {
        currentX -= speed; // Geser ke kiri

        // HITUNG KAPAN HARUS MERESET:
        // Saat lintasan sudah bergeser setengah dari total lebarnya (setelah kartu kloning pertama muncul penuh), 
        // kita langsung lompat kembali ke posisi awal 0. Pengguna tidak akan melihat jeda lompatan ini.
        if (Math.abs(currentX) >= track.scrollWidth / 2) {
            currentX = 0;
        }

        track.style.transform = `translateX(${currentX}px)`;

        // Panggil kembali fungsi ini pada frame berikutnya agar gerakan mulus
        requestAnimationFrame(moveTicker);
    }

    // Mulai gerakan
    moveTicker();
});

//     // ==========================================
//     // 4. Jika semua terisi, simpan data dan pindah halaman
//     // ==========================================
//     const dataPesanan = {
//         tipe: orderType,
//         jam: jam,
//         alamat: alamat,
//         plat: plat,
//         tanggal: tanggal,
//         nama: nama,
//         orang: orang
//     };

//     localStorage.setItem("detailPesananRakyat", JSON.stringify(dataPesanan));
    
//     // Pindah ke halaman pemesanan
//     window.location.href = "menu-pesanan.html";
// };

// ==========================================
// PENANGKAP SINYAL DARI WEB LAIN (AUTO-OPEN MODAL)
// ==========================================
document.addEventListener("DOMContentLoaded", function() {
    // 1. Cek apakah ada pesan '?action=order' di URL (Link)
    const urlParams = new URLSearchParams(window.location.search);
    const action = urlParams.get('action');

    // 2. Jika ada, maka jalankan perintah buka pop-up!
    if (action === 'order') {
        
        /* PILIH SALAH SATU CARA DI BAWAH INI TERGANTUNG KODEMU: */
        
        // CARA A: Meniru klik tombol "Order Now" yang ada di navigasi atas.
        // Ganti '#tombol-order' dengan ID atau Class asli dari tombol Order Now-mu
        const tombolOrder = document.querySelector('.btn-order'); // Contoh jika pakai class
        if (tombolOrder) {
            tombolOrder.click(); // Web akan otomatis mengklik tombol ini
        }

        // ================= ATAU =================

        // CARA B: Memanggil langsung fungsi pembuka modal-nya.
        // Ganti 'bukaModalOrder()' dengan nama fungsi asli yang kamu buat untuk buka pop-up
        // bukaModalOrder(); 
    }
});

// ==========================================
// 4. JALANKAN SEMUANYA SAAT WEB DIBUKA
// ==========================================
loadComponents();