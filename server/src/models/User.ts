// models/User.ts - DÜZELTİLMİŞ
import { Schema, Document, Types, HydratedDocument, model } from "mongoose";

export interface IUserProfile {
  firstName: string;
  lastName: string;
  avatar?: string | null;
  dateOfBirth?: Date;
  school?: string;
  grade?: number;
  city?: string;
  bio?: string;
}

export interface IUser extends Document {
  _id: Types.ObjectId;
  email: string;
  password?: string;
  profile: IUserProfile;
  role: "student" | "teacher" | "admin" | "moderator";
  isVerified: boolean;
  isActive: boolean;
  lastLogin?: Date;
  tokenVersion: number;
  refreshTokens?: string;
  createdAt: Date;
  updatedAt: Date;
}

// Virtual'lar için interface
export interface IUserVirtuals {
  fullName: string;
  age?: number;
}

// Methods için interface
export interface IUserMethods {
  canAttemptQuiz(quizId: Types.ObjectId, maxAttempts: number): boolean;
}

// Statics için interface
export interface IUserStatics {
  findByRole(role: IUser["role"]): Promise<HydratedDocument<IUser>[]>;
  getLeaderboard(limit?: number): Promise<HydratedDocument<IUser>[]>;
}

const ProfileSchema = new Schema<IUserProfile>({
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  avatar: { type: String, default: null },
  dateOfBirth: Date,
  school: String,
  grade: Number,
  city: String,
  bio: String,
});

// Schema'yı generic ile oluştur
const userSchema = new Schema<IUser>(
  {
    email: {
      type: String,
      required: [true, "Email gereklidir"],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, "Şifre gereklidir"],
      minLength: [6, "Şifre en az 6 karakter olmalıdır"],
      select: false,
    },
    profile: ProfileSchema,
    role: {
      type: String,
      enum: ["student", "teacher", "admin", "moderator"],
      default: "student",
    },
    isVerified: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    lastLogin: Date,
    tokenVersion: { type: Number, default: 0 },
    refreshTokens: String,
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Virtual'lar
userSchema.virtual("fullName").get(function (this: IUser) {
  return `${this.profile.firstName} ${this.profile.lastName}`;
});

userSchema.virtual("age").get(function (this: IUser) {
  if (!this.profile.dateOfBirth) return undefined;
  const today = new Date();
  const birthDate = new Date(this.profile.dateOfBirth);
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  if (
    monthDiff < 0 ||
    (monthDiff === 0 && today.getDate() < birthDate.getDate())
  ) {
    age--;
  }
  return age;
});

// Methods
userSchema.methods.changePassword = async function (newPassword: string) {
  this.password = newPassword;
  this.tokenVersion += 1; // Tüm eski token'lar geçersiz!
  await this.save();
};
userSchema.methods.logoutFromDevice = async function (deviceToken: string) {
  // Sadece o cihazın token'ını sil
  this.refreshTokens = this.refreshTokens.filter(
    (token: string) => token !== deviceToken
  );
  await this.save();
};

userSchema.methods.logoutFromAllDevices = async function () {
  this.tokenVersion += 1; // Tüm token'lar geçersiz
  this.refreshTokens = []; // Tüm refresh token'ları temizle
  await this.save();
};

// Statics
userSchema.statics.findByRole = function (role: IUser["role"]) {
  return this.find({ role, isActive: true });
};

userSchema.statics.getLeaderboard = function (limit: number = 10) {
  return this.find({ isActive: true })
    .sort({ "progress.totalXP": -1, "progress.level": -1 })
    .limit(limit)
    .select("profile progress.totalXP progress.level");
};

// Model oluşturma - ARTIK ANY OLMAYACAK
const User = model("User", userSchema);
export default User;
