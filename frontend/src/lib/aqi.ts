import type { Category } from '../types/api'

interface CategoryInfo {
  label: string
  shortLabel: string
  color: string
  textColor: string
  upper: number
  advice: string
}

// US EPA standard colors; dark text where white would not be readable.
export const CATEGORIES: Record<Category, CategoryInfo> = {
  Good: {
    label: 'Baik', shortLabel: 'Baik', color: '#00e400', textColor: '#191919', upper: 50,
    advice: 'Kualitas udara baik. Aman untuk beraktivitas di luar ruangan.',
  },
  Moderate: {
    label: 'Sedang', shortLabel: 'Sedang', color: '#ffff00', textColor: '#191919', upper: 100,
    advice: 'Kualitas udara dapat diterima. Orang yang sangat sensitif sebaiknya membatasi aktivitas berat yang lama di luar ruangan.',
  },
  USG: {
    label: 'Tidak Sehat bagi Kelompok Sensitif', shortLabel: 'Tidak Sehat (Sensitif)', color: '#ff7e00', textColor: '#191919', upper: 150,
    advice: 'Anak-anak, lansia, dan penderita penyakit jantung atau paru sebaiknya mengurangi aktivitas berat di luar ruangan.',
  },
  Unhealthy: {
    label: 'Tidak Sehat', shortLabel: 'Tidak Sehat', color: '#ff0000', textColor: '#ffffff', upper: 200,
    advice: 'Semua orang sebaiknya mengurangi aktivitas berat di luar ruangan. Kelompok sensitif sebaiknya menghindarinya.',
  },
  'Very Unhealthy': {
    label: 'Sangat Tidak Sehat', shortLabel: 'Sangat Tidak Sehat', color: '#8f3f97', textColor: '#ffffff', upper: 300,
    advice: 'Hindari aktivitas di luar ruangan. Gunakan masker yang layak jika harus keluar.',
  },
  Hazardous: {
    label: 'Berbahaya', shortLabel: 'Berbahaya', color: '#7e0023', textColor: '#ffffff', upper: 500,
    advice: 'Kondisi darurat kesehatan. Tetap di dalam ruangan dan tutup ventilasi.',
  },
}

export const CATEGORY_ORDER = Object.keys(CATEGORIES) as Category[]

/** Same binning rule as the backend and notebooks: round(clip(aqi, 0, 500)). */
export function toCategory(aqi: number): Category {
  const rounded = Math.round(Math.min(Math.max(aqi, 0), 500))
  return CATEGORY_ORDER.find((category) => rounded <= CATEGORIES[category].upper) ?? 'Hazardous'
}
