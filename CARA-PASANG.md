# Cara memasang Recap PSP ke repo SekberSumut

## 1. Salin folder
Salin isi ZIP ini ke root repo SekberSumut (gabungkan dengan folder yang sudah ada):

```
lib/psp/                     -> parser Excel, rumus skor, pembuat PDF
components/psp/              -> tampilan laporan + psp.css
app/admin/recap-psp/         -> halaman /admin/recap-psp
```

Jika folder admin Anda bukan `app/admin` (misalnya `app/dashboard`), pindahkan folder
`recap-psp` ke sana. Alamatnya akan menyesuaikan, misalnya `/dashboard/recap-psp`.

Jika proyek memakai folder `src/`, taruh semuanya di dalam `src/`.

## 2. Pasang dependensi
```bash
npm install https://cdn.sheetjs.com/xlsx-0.20.3/xlsx-0.20.3.tgz html2canvas-pro jspdf jszip
```

## 3. Pastikan hanya admin yang bisa membuka
Cek bagaimana dashboard admin sekarang dilindungi:

- **`app/admin/layout.tsx` sudah mengecek login, atau `middleware.ts` mencocokkan `/admin`:**
  tidak perlu apa-apa, `/admin/recap-psp` otomatis ikut terlindungi.
- **Pengecekan login ada di tiap halaman (misalnya `useAuth()` + redirect):**
  buka `app/admin/recap-psp/page.tsx` dan bungkus komponennya dengan pengecek yang sama:
  ```tsx
  return <AdminGuard><RecapPSP /></AdminGuard>;
  ```

Coba buka `/admin/recap-psp` dalam keadaan logout. Harus dialihkan ke halaman login.

## 4. Tambahkan menu di dashboard admin
Di sidebar/menu admin, tambahkan link:
```tsx
<Link href="/admin/recap-psp">Recap PSP</Link>
```

## 5. Catatan
- Import memakai alias `@/` (bawaan create-next-app). Jika repo tidak memakai alias,
  ganti `@/lib/psp/...` dan `@/components/psp/...` dengan path relatif.
- Ini untuk **App Router** (folder `app/`). Jika repo memakai Pages Router (`pages/`),
  buat `pages/admin/recap-psp.tsx` yang berisi `export { default } from "@/app/admin/recap-psp/RecapPSP";`
  dan pindahkan `import "@/components/psp/psp.css"` ke `pages/_app.tsx`.
- Semua gaya ada di dalam class `.psp`, jadi tidak mengubah halaman lain.
- File Excel diproses di browser admin, tidak disimpan ke server/database.

## Cara pakai
Login admin → Recap PSP → seret semua Formulir Identifikasi PSP (.xlsx) →
**Unduh semua PDF** → ZIP berisi `Recap Form - <Nama PMV/C>.pdf` untuk masing-masing PMV/C.
