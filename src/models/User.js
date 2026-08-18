const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name:      { type: String, required: true, trim: true },
  email:     { type: String, required: true, unique: true, lowercase: true, trim: true },
  password:  { type: String, required: true, minlength: 1 },
  city:      { type: String, default: '' },
  work:      { type: String, default: '' },         // student / developer / artist …
  interest:  { type: [String], default: [] },       // ['music','tech','photography']
  bio:       { type: String, default: '' },
  lat:       { type: Number, default: null },        // set when user clicks "Near Me"
  lng:       { type: Number, default: null },
  avatar:    { type: String, default: '' },          // URL (future: cloudinary)
}, { timestamps: true });

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// Compare plain password with hashed
userSchema.methods.comparePassword = function (plain) {
  return bcrypt.compare(plain, this.password);
};

// Never return password to client
userSchema.methods.toSafeObject = function () {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

module.exports = mongoose.model('User', userSchema);
