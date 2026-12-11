import { createInstance } from "i18next";
import { initReactI18next } from "react-i18next";
import { getLocales } from "expo-localization";
const i = createInstance();
const code = getLocales()[0]?.languageCode;
i.use(initReactI18next).init({
  resources: {
    en: { translation: { tagline: "KNOW MORE. UNDERSTAND BETTER." } },
    hi: { translation: {} },
    mr: { translation: {} },
  },
  lng: code === "hi" || code === "mr" ? code : "en",
  fallbackLng: "en",
  interpolation: { escapeValue: false },
});
export default i;
