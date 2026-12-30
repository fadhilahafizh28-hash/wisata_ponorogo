-- Data awal. INSERT IGNORE membuat file ini aman dijalankan berulang kali.
-- Harga tiket dan jam buka adalah DATA CONTOH: cek ke pengelola, lalu perbarui lewat halaman admin.
-- Koordinat adalah perkiraan tingkat kecamatan, hanya dipakai untuk prakiraan cuaca.

INSERT IGNORE INTO kategori (id, nama_kategori) VALUES
  (1, 'Alam'),
  (2, 'Budaya'),
  (3, 'Buatan');

INSERT IGNORE INTO wisata
  (id, nama, kategori_id, deskripsi, alamat, telepon, jam_buka, harga_tiket, link_maps, foto, latitude, longitude, unggulan)
VALUES
  (1, 'Telaga Ngebel', 1,
   'Danau alami di lereng Gunung Wilis dengan udara sejuk dan perbukitan hijau di sekelilingnya. Pengunjung bisa berkeliling telaga, naik perahu, atau mencicipi kuliner di warung tepi telaga.',
   'Desa Ngebel, Kecamatan Ngebel, Ponorogo', '081266168160', 'Setiap hari, 08.00-18.00 WIB', 10000,
   'https://www.google.com/maps/search/?api=1&query=Telaga+Ngebel+Ponorogo', '/img/telaga-ngebel.jpg', -7.798000, 111.632000, 1),
  (2, 'Monumen Reog dan Museum Peradaban', 2,
   'Monumen setinggi 126 meter di bekas tambang gamping Sampung yang mengangkat kesenian Reog Ponorogo. Kawasannya masih dikembangkan, jadi pastikan area yang ingin dikunjungi sudah dibuka.',
   'Desa Sampung, Kecamatan Sampung, Ponorogo', NULL, 'Setiap hari, 08.00-17.00 WIB', 10000,
   'https://www.google.com/maps/search/?api=1&query=Monumen+Reog+Sampung+Ponorogo', NULL, -7.830000, 111.330000, 1),
  (3, 'Air Terjun Pletuk', 1,
   'Air terjun setinggi sekitar 30 meter yang dikelilingi hutan rimbun dan tebing. Suasananya sejuk dan masih asri. Gunakan alas kaki yang tidak licin karena jalurnya bisa basah.',
   'Desa Jurug, Kecamatan Sooko, Ponorogo', NULL, 'Setiap hari, 08.00-16.00 WIB', 5000,
   'https://www.google.com/maps/search/?api=1&query=Air+Terjun+Pletuk+Ponorogo', NULL, -7.880000, 111.640000, 1),
  (4, 'Air Terjun Coban Lawe', 1,
   'Air terjun di kawasan pegunungan Pudak dengan suasana yang masih alami. Cocok untuk pengunjung yang suka berjalan kaki menikmati alam.',
   'Desa Krisik, Kecamatan Pudak, Ponorogo', NULL, 'Setiap hari, 08.00-16.00 WIB', 5000,
   'https://www.google.com/maps/search/?api=1&query=Coban+Lawe+Pudak+Ponorogo', NULL, -7.860000, 111.710000, 0),
  (5, 'Gunung Beruk', 1,
   'Kawasan hutan pinus dengan rumah pohon dan pemandangan perbukitan dari ketinggian sekitar 750 meter di atas permukaan laut.',
   'Desa Karangpatihan, Kecamatan Balong, Ponorogo', NULL, 'Setiap hari, 07.00-17.00 WIB', 5000,
   'https://www.google.com/maps/search/?api=1&query=Gunung+Beruk+Ponorogo', NULL, -7.960000, 111.370000, 0),
  (6, 'Bukit Sunset Mloko Sewu', 3,
   'Bukit wisata dengan banyak spot foto, ayunan, dan area berkemah. Telaga Ngebel terlihat dari ketinggian, paling indah menjelang matahari terbenam.',
   'Kawasan Mloko Sewu, Ponorogo', NULL, 'Setiap hari, 08.00-18.00 WIB', 10000,
   'https://www.google.com/maps/search/?api=1&query=Bukit+Sunset+Mloko+Sewu+Ponorogo', NULL, -7.810000, 111.650000, 0),
  (7, 'Masjid Tegalsari', 2,
   'Masjid bersejarah peninggalan Kiai Ageng Muhammad Besari dengan arsitektur Jawa kuno. Tempat ini masih digunakan untuk beribadah, jadi kenakan pakaian sopan.',
   'Desa Tegalsari, Kecamatan Jetis, Ponorogo', NULL, 'Setiap hari, di luar waktu salat', 0,
   'https://www.google.com/maps/search/?api=1&query=Masjid+Tegalsari+Ponorogo', NULL, -7.930000, 111.490000, 0),
  (8, 'Taman W.A.W. Jaka Tingkir', 3,
   'Taman rekreasi keluarga dengan kolam renang luas dan berbagai wahana air untuk anak-anak.',
   'Jl. Joko Tingkir, Ponorogo', NULL, 'Sabtu-Rabu 08.00-22.00, Kamis 08.00-17.00, Jumat libur', 15000,
   'https://www.google.com/maps/search/?api=1&query=Taman+WAW+Jaka+Tingkir+Ponorogo', NULL, -7.871000, 111.462000, 0);
