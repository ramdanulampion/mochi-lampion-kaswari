# Penyimpanan suara favorit

Jalankan `npm run dev` atau `npm run preview` dengan Node.js 22.13 atau lebih baru. Server lokal memakai SQLite di `node_modules/.cache/lampion-votes.sqlite`.

Untuk deployment Vercel, hubungkan database Redis yang menyediakan API REST Upstash. Atur `UPSTASH_REDIS_REST_URL` dan `UPSTASH_REDIS_REST_TOKEN` sebagai environment variables pada server, atau gunakan pasangan `KV_REST_API_URL` dan `KV_REST_API_TOKEN`. Deploy ulang untuk mengaktifkan konfigurasi. Token harus mengizinkan operasi baca dan tulis, termasuk EVAL. Simpan token di pengaturan server.

Setiap profil browser dikenal melalui cookie pihak pertama. Menghapus cookie atau memakai profil lain menghasilkan identitas baru. Daftar kategori dan ID produk untuk pemungutan suara berada di `server/vote-groups.json`. Peringkat memakai tiga jumlah suara tertinggi berdasarkan urutan produk, termasuk semua produk yang seri pada batas peringkat ketiga. Lencana mulai muncul setelah produk mendapat suara.

Saat HTML dibuka dari file, pilihan **Favorit lokal** disimpan pada browser dan hanya berlaku untuk versi offline.
