// utils/emailSender.js
import nodemailer from "nodemailer";

// Email gönderme sonucu interface'i
interface EmailResult {
  success: boolean;
  error?: string;
}

// Transporter configuration
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_SERVICE,
  port: parseInt(process.env.EMAIL_PORT || "587"),
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD,
  },
});

// Genel email gönderme fonksiyonu
const sendEmail = async (
  to: string,
  subject: string,
  html: string
): Promise<EmailResult> => {
  try {
    // Environment variable kontrolleri
    if (!process.env.EMAIL_FROM) {
      throw new Error("EMAIL_FROM environment variable is not defined");
    }

    await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to,
      subject,
      html,
    });

    console.log(`Email successfully sent to: ${to}`);
    return { success: true };
  } catch (error: any) {
    console.error("Email send error:", error);
    return {
      success: false,
      error: error.message || "Email gönderilirken bir hata oluştu",
    };
  }
};

// Email doğrulama maili gönderme
export const sendVerificationEmail = async (
  email: string,
  token: string,
  name: string
): Promise<EmailResult> => {
  try {
    // Environment variable kontrolü
    if (!process.env.FRONTEND_URL) {
      throw new Error("FRONTEND_URL environment variable is not defined");
    }

    const verificationUrl = `${process.env.FRONTEND_URL}/verify-email?token=${token}`;

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Email Doğrulama</title>
        <style>
          body { 
            font-family: Arial, sans-serif; 
            line-height: 1.6; 
            color: #333; 
            margin: 0; 
            padding: 0; 
          }
          .container { 
            max-width: 600px; 
            margin: 0 auto; 
            padding: 20px; 
            background-color: #f9f9f9;
          }
          .header { 
            background: linear-gradient(135deg, #2563eb, #1d4ed8);
            color: white;
            padding: 30px 20px;
            text-align: center;
            border-radius: 10px 10px 0 0;
          }
          .content { 
            background: white;
            padding: 30px 20px;
            border-radius: 0 0 10px 10px;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
          }
          .button { 
            background-color: #2563eb; 
            color: white; 
            padding: 14px 35px; 
            text-decoration: none; 
            border-radius: 8px; 
            display: inline-block; 
            font-weight: bold;
            font-size: 16px;
            margin: 20px 0;
            transition: background-color 0.3s;
          }
          .button:hover {
            background-color: #1d4ed8;
          }
          .footer { 
            color: #666; 
            font-size: 14px; 
            margin-top: 30px;
            padding-top: 20px;
            border-top: 1px solid #e5e5e5;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1 style="margin: 0; font-size: 28px;">📚 Fizik Platform</h1>
            <p style="margin: 10px 0 0 0; opacity: 0.9;">Email Doğrulama</p>
          </div>
          <div class="content">
            <h2 style="color: #2563eb; margin-top: 0;">Merhaba ${name}!</h2>
            <p>Fizik Platform'a hoş geldin! Hesabını aktif etmek ve eğitim macerana başlamak için aşağıdaki butona tıklaman gerekiyor:</p>
            
            <div style="text-align: center;">
              <a href="${verificationUrl}" class="button">Email Adresimi Doğrula</a>
            </div>

            <p>Veya aşağıdaki linki tarayıcına kopyalayabilirsin:</p>
            <p style="word-break: break-all; background-color: #f3f4f6; padding: 10px; border-radius: 5px; font-size: 12px;">
              ${verificationUrl}
            </p>

            <div class="footer">
              <p><strong>Önemli:</strong> Bu link 24 saat içinde geçerliliğini yitirecek.</p>
              <p>Eğer bu hesabı oluşturmadıysan, bu emaili görmezden gelebilirsin.</p>
              <p style="margin-top: 20px; font-size: 12px;">
                Soruların için: <a href="mailto:destek@fizikplatform.com" style="color: #2563eb;">destek@fizikplatform.com</a>
              </p>
            </div>
          </div>
        </div>
      </body>
      </html>
    `;

    return await sendEmail(
      email,
      "📧 Email Adresini Doğrula - Fizik Platform",
      html
    );
  } catch (error: any) {
    console.error("Verification email error:", error);
    return {
      success: false,
      error: error.message || "Doğrulama emaili gönderilirken bir hata oluştu",
    };
  }
};

// Şifre sıfırlama maili gönderme
export const sendPasswordResetEmail = async (
  email: string,
  token: string,
  name: string
): Promise<EmailResult> => {
  try {
    // Environment variable kontrolü
    if (!process.env.FRONTEND_URL) {
      throw new Error("FRONTEND_URL environment variable is not defined");
    }

    const resetLink = `${process.env.FRONTEND_URL}/reset-password/${token}`;

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Şifre Sıfırlama</title>
        <style>
          body { 
            font-family: Arial, sans-serif; 
            line-height: 1.6; 
            color: #333; 
            margin: 0; 
            padding: 0; 
          }
          .container { 
            max-width: 600px; 
            margin: 0 auto; 
            padding: 20px; 
            background-color: #f9f9f9;
          }
          .header { 
            background: linear-gradient(135deg, #dc2626, #b91c1c);
            color: white;
            padding: 30px 20px;
            text-align: center;
            border-radius: 10px 10px 0 0;
          }
          .content { 
            background: white;
            padding: 30px 20px;
            border-radius: 0 0 10px 10px;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
          }
          .button { 
            background-color: #dc2626; 
            color: white; 
            padding: 14px 35px; 
            text-decoration: none; 
            border-radius: 8px; 
            display: inline-block; 
            font-weight: bold;
            font-size: 16px;
            margin: 20px 0;
            transition: background-color 0.3s;
          }
          .button:hover {
            background-color: #b91c1c;
          }
          .footer { 
            color: #666; 
            font-size: 14px; 
            margin-top: 30px;
            padding-top: 20px;
            border-top: 1px solid #e5e5e5;
          }
          .warning {
            background-color: #fef2f2;
            border: 1px solid #fecaca;
            border-radius: 8px;
            padding: 15px;
            margin: 20px 0;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1 style="margin: 0; font-size: 28px;">🔐 Fizik Platform</h1>
            <p style="margin: 10px 0 0 0; opacity: 0.9;">Şifre Sıfırlama</p>
          </div>
          <div class="content">
            <h2 style="color: #dc2626; margin-top: 0;">Şifre Sıfırlama Talebi</h2>
            <p>Merhaba <strong>${name}</strong>,</p>
            <p>Şifreni sıfırlamak için bir talepte bulundun. Aşağıdaki butona tıklayarak yeni şifre oluşturabilirsin:</p>
            
            <div style="text-align: center;">
              <a href="${resetLink}" class="button">Şifremi Sıfırla</a>
            </div>

            <p>Veya aşağıdaki linki tarayıcına kopyalayabilirsin:</p>
            <p style="word-break: break-all; background-color: #f3f4f6; padding: 10px; border-radius: 5px; font-size: 12px;">
              ${resetLink}
            </p>

            <div class="warning">
              <p style="margin: 0; color: #dc2626; font-weight: bold;">⚠️ Güvenlik Uyarısı:</p>
              <p style="margin: 5px 0 0 0;">Bu linki kimseyle paylaşma! Bu link 1 saat içinde geçerliliğini yitirecek.</p>
            </div>

            <div class="footer">
              <p>Eğer şifre sıfırlama talebinde bulunmadıysan, bu emaili görmezden gelebilirsin. Hesabın güvende olmaya devam edecek.</p>
              <p style="margin-top: 20px; font-size: 12px;">
                Soruların için: <a href="mailto:destek@fizikplatform.com" style="color: #2563eb;">destek@fizikplatform.com</a>
              </p>
            </div>
          </div>
        </div>
      </body>
      </html>
    `;

    return await sendEmail(email, "🔐 Şifre Sıfırlama - Fizik Platform", html);
  } catch (error: any) {
    console.error("Password reset email error:", error);
    return {
      success: false,
      error:
        error.message || "Şifre sıfırlama emaili gönderilirken bir hata oluştu",
    };
  }
};

// Transporter bağlantısını test etme fonksiyonu
export const verifyEmailTransporter = async (): Promise<boolean> => {
  try {
    await transporter.verify();
    console.log("Email transporter bağlantısı başarılı");
    return true;
  } catch (error) {
    console.error("Email transporter bağlantı hatası:", error);
    return false;
  }
};

export default {
  sendVerificationEmail,
  sendPasswordResetEmail,
  verifyEmailTransporter,
};
