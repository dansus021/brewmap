# BrewMap · Batu & Malang

[coffee.json](coffee.json) berisi 50 usaha di Kota Batu dan Kota Malang. Data dihimpun 25 Desember 2026 untuk pencarian tempat ngopi. Foto kedai memiliki tautan sumber di galeri. Gambar pada diorama dan koleksi bersifat ilustratif. Data bukan hasil verifikasi di lokasi.

## Cara membaca

- Setiap entri memiliki id tetap, nama, kota, kecamatan, alamat, koordinat, Google Maps, kontak publik jika tersedia, menu pilihan, tag, jam, estimasi per orang, dan sumber. Lokasi dibatasi berdasarkan alamat administratif.
- sourceUrls[0] adalah halaman EatOut per tempat. Alamat, koordinat, Google Maps, jam, estimasi, fasilitas, telepon dan sebagian besar tautan Instagram berasal dari data publik halaman tersebut. sourceUpdated adalah tanggal perubahan halaman sumber, bukan tanggal konfirmasi pemilik. Tautan Maps dan Instagram merupakan rujukan, bukan klaim pemeriksaan langsung.
- Sumber tambahan per tempat meliputi Janus untuk specialty dan roastery, Amstirdam untuk menu, Instagram dan jam, detikJatim untuk Instagram Kopi Sontoloyo serta Radar Batu untuk konteks Stoffel. Tag merupakan klasifikasi editorial berdasarkan informasi pada sumber terkait. Fasilitas dan menu dapat berubah. Tidak ada rating atau teks ulasan pelanggan.
- hours mengikuti Senin hingga Minggu dalam WIB. null berarti tidak ada jam yang tercatat. Periksa langsung sebelum berangkat. Angka 00:00–23:59 menandakan sehari penuh. spend memakai rupiah, rb berarti ribu, bukan harga satu menu atau minimum order. Promo perlu dicek ulang.
- specialty memerlukan penyebutan specialty atau spesialti. filter menandai kopi filter. pastry mencakup produk pastry termasuk croissant dan Danish. Ketiadaan tag berarti belum tercatat. 24h hanya untuk jadwal sehari penuh tiap hari.
- Perbarui dengan sumber bertanggal. Jangan mengganti id saat memperbaiki nama. Jangan cantumkan kontak pribadi, data yang tidak bersumber atau kiriman pengguna tanpa verifikasi.

## English

50 public coffee venue listings, split evenly between Batu City and Malang City. Each sourceUrls array starts with the venue's EatOut page. Map links, coordinates, business contacts, estimated spending and facilities come from public listings. Additional sources cover selected menus, social links and coffee categories. No owner verification is implied. Hours run Monday through Sunday in Western Indonesian Time. Null means unlisted. Spending is per guest in rupiah, not a menu price. Missing tags are unknown. Confirm details before visiting.

## Referensi harga dan akun

priceReference memakai IDR per item. Jenis receipt berasal dari struk pengunjung dengan tanggal pembelian, sedangkan delivery berasal dari daftar pesan antar pihak ketiga. Harga tersebut hanya referensi historis dan tidak menunjukkan harga makan di tempat saat ini. Sumber tambahan berupa tautan pada situs Janus dan Amstirdam dipakai untuk akun Instagram, TikTok, dan Facebook kedua kedai.

Item prices in IDR are historical receipt or third-party delivery references only. They are not current dine-in quotes. Social profiles for Janus and Amstirdam were linked from their websites.

## Galeri, ringkasan, dan komentar

- galleries.json menghubungkan id kedai dengan foto yang dimuat dari situs penerbit, tautan kredit, dan profil Instagram tambahan. Foto tidak disalin ke repositori. Atribusi menunjukkan sumber tampilan, bukan konfirmasi hak cipta atau izin distribusi ulang. Periksa cabang sebelum menambah foto. Profil bermerek dapat memuat lokasi lain. Jika sumber hilang, hapus entri foto dan pertahankan tautan Maps.
- summaries.json memuat ringkasan AI dalam bahasa Indonesia dan Inggris berdasarkan data katalog. Tidak ada panggilan model saat membuka laman. Periksa ulang ringkasan saat data kedai berubah.
- Setiap diskusi memakai satu GitHub Issue publik dengan judul [BrewMap] diikuti spasi dan id kedai. Pengunjung mengonfirmasi sendiri penerbitan di GitHub. BrewMap membaca 100 issue terbuka terbaru dan menampilkan hingga 10 balasan awal per utas. Tautan diskusi tetap tersedia jika kuota API tercapai. Tidak ada token GitHub di aplikasi.
