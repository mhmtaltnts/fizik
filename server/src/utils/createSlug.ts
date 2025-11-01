const createSlug = (text: string) => {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "") // Özel karakterleri kaldır
    .replace(/[\s_-]+/g, "-") // Boşlukları tireye çevir
    .replace(/^-+|-+$/g, ""); // Baştaki ve sondaki tireleri kaldır
};

export default createSlug;
