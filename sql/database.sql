CREATE DATABASE IF NOT EXISTS kampus_bun;
USE kampus_bun;

CREATE TABLE jurusan (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nama_jurusan VARCHAR(100) NOT NULL
);

CREATE TABLE mahasiswa (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nama VARCHAR(100) NOT NULL,
  jurusan_id INT,
  angkatan INT,
  FOREIGN KEY (jurusan_id) REFERENCES jurusan(id) ON DELETE SET NULL
);

INSERT INTO jurusan (nama_jurusan) VALUES
('Sistem Informasi'),
('Informatika'),
('Teknik Komputer');

INSERT INTO mahasiswa (nama, jurusan_id, angkatan) VALUES
('Andi', 1, 2022),
('Siti', 2, 2023);
