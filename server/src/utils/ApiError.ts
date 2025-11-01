/**
 * src/utils/ApiError.ts
 * * Uygulama genelinde kullanılacak özel HTTP hata sınıfı.
 * Bu sayede controller'larda sadece hata fırlatılır, middleware hatayı yakalayıp
 * uygun HTTP yanıtını döner.
 */
class ApiError extends Error {
  public statusCode: number;
  public isOperational: boolean;
  public details?: any; // Opsiyonel ek detaylar

  /**
   * Yeni bir API Hatası oluşturur.
   * @param statusCode - HTTP durum kodu (örn: 400, 401, 404)
   * @param message - Hata mesajı
   */
  constructor(statusCode: number, message: string, details?: any) {
    // Hata sınıfının yapılandırıcısını çağırır
    super(message);

    // HTTP durum kodunu ayarlar
    this.statusCode = statusCode;

    // Bu hatanın bilinen bir hata olduğunu (operasyonel hata) işaretler.
    // Bilinmeyen hatalar (programlama hataları) 500 olarak ele alınmalıdır.
    this.isOperational = true;
    this.details = details; // Ek detayları kaydet

    // TypeScript'te sınıf miras alırken doğru prototipi ayarlar
    Object.setPrototypeOf(this, ApiError.prototype);
  }
}

export default ApiError;
