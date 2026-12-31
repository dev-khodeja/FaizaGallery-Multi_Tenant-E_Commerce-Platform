import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, lowercase: true, trim: true, maxlength: 254 },
    password: { type: String, required: true, minlength: 12, maxlength: 128 },
    tokenVersion: { type: Number, default: 0 },
    role: { type: String, enum: ['org_admin', 'customer'], default: 'customer' },
    organization: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Organization',
      required: true,
    },
    address: {
      street: String,
      city: String,
      postalCode: String,
      country: String,
      phone: String,
    },
    billingAddress: {
      name: String,
      street: String,
      city: String,
      postalCode: String,
      country: String,
      phone: String,
    },
    resetOtpHash: { type: String, select: false },
    resetOtpExpires: { type: Date, select: false },
    resetOtpCreatedAt: { type: Date, select: false },
    resetTokenNonce: { type: String, select: false },
  },
  { timestamps: true }
);

// Customers and admins are unique per email within an organization.
userSchema.index({ organization: 1, email: 1 }, { unique: true, partialFilterExpression: { organization: { $type: 'objectId' } } });

userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) return next();
  this.tokenVersion = (this.tokenVersion || 0) + 1;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.matchPassword = function matchPassword(enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

userSchema.methods.toSafeObject = function toSafeObject() {
  const { _id, name, email, role, organization, address, billingAddress, createdAt } = this;
  return { _id, name, email, role, organization, address, billingAddress, createdAt };
};

const User = mongoose.model('User', userSchema);

export default User;
