import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import RefreshToken from '../models/refreshToken.js';

const tokenTime = process.env.TOKEN_TIME;
const refreshTokenTime = process.env.REFRESH_TOKEN_TIME;

export const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');
export const createJti = () => crypto.reandomBytes(16).toString("hex");
export const signAccessToken = (user) => {
    const payload = { id: user._id.toString(), email: user.email };
    return jwt.sign(payload, process.env.TOKEN, { expiresIn: tokenTime })
}
export const signRefreshToken = (user, jti) => {
    const payload = { id: user._id.toString(), jti};
    return jwt.sign(payload, process.env.REFRESH_TOKEN, {expiresIn: process.env.refreshTokenTime});
}
export const persistRefreshToken = async ({user, refreshToken, jti, ip, userAgent}) => {
    const toHash = hashToken(refreshToken);
    const expiresAt = new Date(Date.now() + refreshTokenTime * 1000);
    await RefreshToken.create({user: user._id, tokenHash, jti, expiresAt, ip, userAgent})
}
export function setRefreshCookie(res, refreshToken) {
  const isProd = process.env.NODE_ENV === 'production';
  res.cookie('refresh_token', refreshToken, {
    httpOnly: true,
    secure: isProd,
    sameSite: 'strict',
    path: '/api/auth/refresh',
    maxAge: REFRESH_TTL_SEC * 1000
  });
}

export async function rotateRefreshToken(oldDoc, user, req, res) {
  // revoke old
  oldDoc.revokedAt = new Date();
  const newJti = createJti();
  oldDoc.replacedBy = newJti;
  await oldDoc.save();

  // issue new
  const newAccess = signAccessToken(user);
  const newRefresh = signRefreshToken(user, newJti);
  await persistRefreshToken({
    user,
    refreshToken: newRefresh,
    jti: newJti,
    ip: req.ip,
    userAgent: req.headers['user-agent'] || ''
  });
  setRefreshCookie(res, newRefresh);
  return { accessToken: newAccess };
}