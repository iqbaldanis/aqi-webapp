# AQI Jakarta — Prakiraan 48 Jam (Recursive XGBoost)

Web app yang memprediksi US EPA AQI Jakarta per jam untuk 48 jam ke depan. Model yang dipakai adalah XGBoost dari `02_xgboost.ipynb`, dengan data live dari Open-Meteo.

```
aqi-webapp/
├── backend/                 FastAPI
│   ├── app/
│   │   ├── config.py        koordinat, URL API, konstanta
│   │   ├── aqi.py           rumus AQI EPA 2024 + kategori
│   │   ├── features.py      cleaning + 20 fitur (identik dengan notebook)
│   │   ├── open_meteo.py    pengambilan data Open-Meteo
│   │   ├── forecaster.py    loop recursive 48 jam
│   │   ├── service.py       menyusun respons + cache per jam
│   │   ├── schemas.py       kontrak JSON
│   │   └── main.py          endpoint /api/forecast & /api/evaluation
│   ├── models/xgboost.json  model (format native XGBoost)
│   ├── data/evaluation.json ringkasan hasil ketiga notebook
│   └── requirements.txt
└── frontend/                React + Vite + TypeScript + Tailwind + Recharts
    └── src/
        ├── features/forecast/    kartu AQI, grafik, ringkasan harian, daftar per jam
        ├── features/evaluation/  tabel perbandingan model
        ├── components/  hooks/  lib/  types/
```

## Menjalankan secara lokal

Butuh Python 3.11+ dan Node.js 20+.

**1. Backend** (terminal pertama)

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate            # macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Buka http://localhost:8000/docs untuk mencoba kedua endpoint.

**2. Frontend** (terminal kedua)

```bash
cd frontend
npm install
copy .env.example .env            # macOS/Linux: cp .env.example .env
npm run dev
```

Buka http://localhost:5173.

## Deploy gratis: Render (backend) + Vercel (frontend)

Upload proyek ke GitHub terlebih dahulu.

**Backend di Render** → New → Web Service → pilih repo:

| Pengaturan | Nilai |
|---|---|
| Root Directory | `backend` |
| Runtime | Python 3 |
| Build Command | `pip install -r requirements.txt` |
| Start Command | `uvicorn app.main:app --host 0.0.0.0 --port $PORT` |
| Instance Type | Free |
| Environment variable `PYTHON_VERSION` | versi Python 3.13 (misalnya `3.13.5`) |
| Environment variable `ALLOWED_ORIGINS` | URL Vercel kamu, misalnya `https://aqi-jakarta.vercel.app` |

Paket gratis Render akan "tidur" setelah 15 menit tanpa request. Request pertama setelah itu butuh sekitar 1 menit, dan frontend sudah menampilkan pesan tunggu untuk kasus ini.

**Frontend di Vercel** → Add New Project → pilih repo:

| Pengaturan | Nilai |
|---|---|
| Root Directory | `frontend` |
| Framework Preset | Vite |
| Environment variable `VITE_API_BASE_URL` | URL Render kamu, misalnya `https://aqi-jakarta-api.onrender.com` (tanpa `/` di akhir) |

Setelah Vercel memberi URL, masukkan URL itu ke `ALLOWED_ORIGINS` di Render, lalu redeploy backend.

## Konsistensi dengan training

- Polutan diambil dari `-6.2, 106.8` dan cuaca dari `-6.151142, 106.8421`, sama dengan CSV training.
- Cleaning, rumus AQI, 20 fitur (termasuk `ddof=1`), dan clip `[0, 500]` identik dengan notebook. Backend sudah diuji menghasilkan prediksi yang sama persis dengan simulasi notebook pada data Test.
- Saat startup, backend memeriksa bahwa urutan fitur di `xgboost.json` sama dengan urutan fitur di kode.

## Jika model dilatih ulang

Tambahkan sel ini di akhir §10 `02_xgboost.ipynb`, jalankan, lalu salin hasilnya ke `backend/models/`:

```python
model.save_model(os.path.join(MODEL_DIR, "xgboost.json"))
```

Perbarui juga angka di `backend/data/evaluation.json` sesuai output §9 dan §13 ketiga notebook.
