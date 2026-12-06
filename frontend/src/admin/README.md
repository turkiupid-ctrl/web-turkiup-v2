# Admin module

Folder ini menampung UI Panel Admin TurkiUp yang saat ini masih memakai data mock.

## Struktur

- `pages/` - halaman admin seperti dashboard dan manajemen universitas.
- `data/` - data mock sementara untuk kebutuhan UI.
- `layouts/` - layout admin yang dapat dipisahkan saat autentikasi ditambahkan.
- `components/` - komponen bersama khusus admin.
- `routes/` - route admin untuk migrasi ke project/subdomain terpisah.

## Migrasi ke subdomain

Saat backend dan autentikasi mulai diterapkan, folder `src/admin/` dapat dipindahkan ke project frontend admin terpisah tanpa mengubah komponen landing page. Route lokal `/admin` dipertahankan untuk development sampai subdomain admin siap digunakan.
