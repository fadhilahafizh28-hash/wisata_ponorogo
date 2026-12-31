-- Struktur database Wisata Ponorogo (lima tabel sesuai proposal).
-- Dijalankan otomatis oleh "npm run db:setup".
-- Kolom deleted_at dipakai untuk soft delete: NULL = aktif, terisi = terhapus.

CREATE TABLE IF NOT EXISTS admin (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  password VARCHAR(100) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS customer (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nama VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  no_hp VARCHAR(20) NOT NULL,
  password VARCHAR(100) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS kategori (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nama_kategori VARCHAR(50) NOT NULL,
  deleted_at DATETIME NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS wisata (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nama VARCHAR(120) NOT NULL,
  kategori_id INT UNSIGNED NOT NULL,
  deskripsi TEXT NOT NULL,
  alamat VARCHAR(255) NOT NULL,
  telepon VARCHAR(20) NULL,
  jam_buka VARCHAR(100) NOT NULL,
  harga_tiket INT UNSIGNED NOT NULL,
  link_maps VARCHAR(500) NOT NULL,
  foto VARCHAR(255) NULL,
  latitude DECIMAL(9,6) NULL,
  longitude DECIMAL(9,6) NULL,
  unggulan TINYINT(1) NOT NULL DEFAULT 0,
  deleted_at DATETIME NULL DEFAULT NULL,
  CONSTRAINT fk_wisata_kategori FOREIGN KEY (kategori_id) REFERENCES kategori (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS pemesanan (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  kode_pesanan VARCHAR(30) NOT NULL UNIQUE,
  customer_id INT UNSIGNED NOT NULL,
  wisata_id INT UNSIGNED NOT NULL,
  nama_pemesan VARCHAR(100) NOT NULL,
  no_hp VARCHAR(20) NOT NULL,
  tanggal_kunjungan DATE NOT NULL,
  jumlah_tiket INT UNSIGNED NOT NULL,
  total_harga INT UNSIGNED NOT NULL,
  metode_bayar ENUM('qris', 'transfer', 'ewallet', 'cash') NOT NULL,
  status ENUM('menunggu', 'lunas', 'dibatalkan') NOT NULL DEFAULT 'menunggu',
  waktu_pesan TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_pemesanan_customer FOREIGN KEY (customer_id) REFERENCES customer (id),
  CONSTRAINT fk_pemesanan_wisata FOREIGN KEY (wisata_id) REFERENCES wisata (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Isi file foto wisata. Disimpan di database supaya tidak hilang saat web di-deploy ulang.
CREATE TABLE IF NOT EXISTS foto (
  nama VARCHAR(50) PRIMARY KEY,
  tipe VARCHAR(20) NOT NULL,
  isi MEDIUMBLOB NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
