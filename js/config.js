/* ===== App ayarları — yalnız bu faylı dəyişmək kifayətdir ===== */
window.APP_CONFIG = {
  appName: "İngilis dili — DİM sınaqları",

  // Müəllimin WhatsApp nömrəsi: ölkə kodu ilə, "+" və boşluq olmadan. Məsələn: "994501234567"
  // Boş qalsa, WhatsApp açılanda şagird kontaktı özü seçir.
  teacherWhatsApp: "",

  // Esse yoxlaması üçün süni intellekt serveri (Cloudflare Worker ünvanı, məs.: "https://dim-esse.xxx.workers.dev")
  // Boş qalsa: Claude-da açılanda Claude-un özü yoxlayır, başqa yerdə sadə qaydalarla yoxlanılır.
  aiProxyUrl: "https://dim-esse.nesirova-ulker92.workers.dev",

  // Ehtiyat qrammatika/orfoqrafiya yoxlaması (pulsuz ictimai LanguageTool)
  languageToolUrl: "https://api.languagetool.org/v2/check",

  // Qeydiyyatda seçilən siniflər və hərflər
  grades: [9, 10, 11],
  classLetters: ["A", "B", "C", "D", "E", "F", "G"]
};
