# VIP Coffee Shop Room — Interactive 3D Walkthrough

Aplikasi web 3D interaktif dan photorealistic berbasis **Three.js (`three@0.170.0` ES Modules via jsDelivr importmap)** yang mereplikasi ruang VIP Coffee Shop berukuran **4.0m × 4.0m × 3.2m** dengan pencahayaan PBR, refleksi IBL (`PMREMGenerator` + `RoomEnvironment`), `PCFSoftShadowMap`, tekstur PBR prosedural, serta antarmuka glassmorphic ala Apple.

🔗 **Live Demo (GitHub Pages):** https://bmawjy.github.io/neilviproom/

## Spesifikasi Arsitektur & Interior

- **Dimensi Ruangan:** `4.0m (W) × 4.0m (D) × 3.2m (H)`
- **Material Utama:**
  - Dinding matte warm grey (**Mowilex Retro Grey E092**, `#6E6863`)
  - Lantai keramik marmer hitam berurat (`#1E1E1E`) dengan clearcoat specular reflection
  - Drop ceiling recessed (`#78726D`) dengan hidden cove LED strip `2800K` (`#FFD29D`), 2 recessed downlights, dan matte black track lighting rail di belakang dengan 3 spotlight
- **Dinding Kiri (West):** Jendela besar berbingkai hitam (`#1A1A1A`) kaca frosted daylight, 2 exhaust fan kotak matte black berdampingan di atas jendela, dan 1 unit split A/C putih di sebelah kanannya.
- **Zona Lounge Depan-Kiri:** Sofa sectional L-shape kulit cokelat tua (`#4A3528`), karpet mottled taupe & charcoal, meja kopi bulat marmer hitam berurat dengan base silinder walnut.
- **Zona Dining Belakang-Kiri:** Meja makan walnut persegi panjang (`1.4m × 0.8m`) dengan 4 kursi dining upholstered fabric beige-grey (2 kiri, 2 kanan).
- **Zona Display Belakang-Kanan:** Credenza walnut + 4 rak melayang walnut dengan LED strip `2800K` di bawah tiap rak berisi perlengkapan pour-over (V60, gooseneck kettle, canister, French press, buku, frame foto) + panel HPL vertical walnut wood slat di sudut kanan belakang.
- **Dinding Kanan (East):** Smart TV 65 inci miring sedikit ke bawah menghadap sofa, dan pintu tinggi berbingkai hitam (`#222222`) dengan kaca fluted/reeded vertikal di depan kanan.

## Fitur Interaktif & UI

- **Inside 360° View** & **Cutaway / Dollhouse View** (otomatis menyembunyikan dinding & plafon yang menghalangi kamera)
- **OrbitControls** halus dengan damping + navigasi **WASD / Arrow keys**
- **Floating Bottom Pill Camera Presets:** `360° Free`, `Entrance`, `Top Plan`, `Lounge & TV`, dan `Dollhouse`
- **5 Interactive 3D Hotspots:** `A/C & Exhaust`, `L-Sofa`, `Coffee Shelf`, `65" Smart TV`, dan `Dining Table`
- **Apple-Style Glassmorphic Side Drawer:**
  - Toggle **Daylight / Evening Mood**
  - Toggle **65" Smart TV** On/Off
  - Toggle **Shelf LEDs (2800K)** On/Off
  - Toggle **Interactive Hotspots**
  - Toggle **Room Measurements (`4.0m × 4.0m × 3.2m`)**

## Struktur Proyek

```text
├── index.html          # Entry point, jsDelivr importmap three@0.170.0 & glassmorphic UI
├── styles.css          # Styling Apple-style glassmorphism & responsive layout
├── README.md           # Dokumentasi proyek
└── js/
    ├── textures.js     # Generator tekstur PBR prosedural (marmer, dinding, walnut, kulit, karpet, fabric, kaca fluted, TV)
    ├── room.js         # Arsitektur 4.0m × 4.0m × 3.2m, drop ceiling, jendela, exhaust, A/C, pintu kaca fluted, wood slat & measurement guides
    ├── furniture.js    # Sofa L-shape, meja kopi marmer, meja makan & 4 kursi, credenza, 4 rak melayang + pour-over gear, Smart TV 65"
    ├── lighting.js     # PMREMGenerator, RoomEnvironment, PCFSoftShadowMap, RectAreaLight & mood controls
    └── main.js         # WebGLRenderer, OrbitControls, WASD, auto-cutaway, camera presets, 3D hotspots & UI bindings
```

## Menjalankan Secara Lokal

Karena menggunakan ES Modules, jalankan melalui static HTTP server lokal:

```bash
python3 -m http.server 8080
# lalu buka http://localhost:8080
```
