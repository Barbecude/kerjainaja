export const TASK_CATEGORIES = [
  { value: "it_dan_programming", label: "IT & Programming" },
  { value: "desain_dan_kreatif", label: "Desain & Kreatif" },
  { value: "video_dan_audio", label: "Video & Audio" },
  { value: "penulisan_dan_terjemahan", label: "Penulisan & Terjemahan" },
  { value: "pendidikan_dan_akademik", label: "Pendidikan & Akademik" },
  { value: "digital_marketing", label: "Digital Marketing" },
  { value: "bisnis_dan_keuangan", label: "Bisnis & Keuangan" },
  { value: "data_dan_analitik", label: "Data & Analitik" },
  { value: "admin_dan_dukungan", label: "Admin & Dukungan" },
  { value: "gaya_hidup", label: "Gaya Hidup" },
  { value: "lainnya", label: "Lainnya" }
];

export function getCategoryLabel(value: string) {
  return TASK_CATEGORIES.find((cat) => cat.value === value)?.label || "Lainnya";
}
