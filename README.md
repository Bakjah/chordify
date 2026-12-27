# Chordify v1.1

Platform web komunitas chord gitar — Tubes PBO.
**Frontend:** React + Vite + Tailwind CSS · **Backend:** Java Spring Boot · **DB:** MySQL · **API:** REST + JWT

| Nama | NIM |
| Moch Bagja fadillah | 607062500023||
| Tarangga Untara | 607062500018 |  |
| Alfina Dwi Hidayati | 607062500026 |


## Menjalankan

```bash
# 1. Database (atau pakai MySQL sendiri)
docker compose up -d          # user root / password root

# 2. Backend  (butuh JDK 17 + Maven)
cd backend
# sesuaikan DB_PASSWORD jika perlu: export DB_PASSWORD=root
mvn spring-boot:run           # http://localhost:8080

# 3. Frontend (butuh Node 18+)
cd frontend
cp .env.example .env
npm install
npm run dev                   # http://localhost:5173
```

Akun admin awal (dibuat otomatis): `admin@chordify.local` / `Admin12345!`  — ganti lewat env `ADMIN_*`.
Akun contoh (password `Chordify123!`): `bagja@mail.com` (Admin), `nadya@mail.com`, `dimas@mail.com`, `team@noah.id` (Verified), `user@mail.com`.

## Status halaman

| Halaman | Route | Status |
|---|---|---|
| Welcome Landing, Login, Register | `/`, `/login`, `/register` | ✅ selesai |
| Home, Song Library, Song Detail (Transpose, Capo, Playback, Report) | `/home`, `/songs`, `/songs/:id` | ✅ selesai |
| Personal Library (Favorites, Playlists, Recently Viewed) | `/library`, `/favorites`, `/playlists` | ✅ selesai |
| Contributions (My Contributions, Add Song, Edit Song) | `/contributions`, `/songs/new`, `/songs/:id/edit` | ✅ selesai |
| Public Profile, Verification Request, Notifications | `/profile/:username`, `/verification`, `/notifications` | ✅ selesai |
| Admin Console (Dashboard, Songs, Artists, Genres, Users, Reports, Verification) | `/admin/*` | ✅ selesai |

## Struktur

```
chordify/
├── frontend/   React app (pages, components, routes, services, context)
├── backend/    Spring Boot (controller → service → repository → model)
└── docker-compose.yml
```
