import mongoose, { Schema } from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new Schema({
    username: { type: String, required: true },
    email: { type: String, requird: true, unique: true },
    password: { type: String, required: true }
})

userSchema.pre('save', async function (next) {

    if (!this.isModified('password')) return next();
    this.password = await bcrypt.hash(this.password, 10);

})

export default mongoose.model("User", userSchema);