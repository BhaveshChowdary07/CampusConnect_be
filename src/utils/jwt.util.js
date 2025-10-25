import jwt from 'jsonwebtoken';
import { jwtConfig } from '../config/jwt.js';

// Generate Access Token (short-lived)
export const generateAccessToken = (payload) => {
  return jwt.sign(
    payload, 
    jwtConfig.accessToken.secret, 
    {
      expiresIn: jwtConfig.accessToken.expiresIn,
      algorithm: jwtConfig.accessToken.algorithm
    }
  );
};

// Generate Refresh Token (long-lived)
export const generateRefreshToken = (payload) => {
  return jwt.sign(
    payload, 
    jwtConfig.refreshToken.secret, 
    {
      expiresIn: jwtConfig.refreshToken.expiresIn,
      algorithm: jwtConfig.refreshToken.algorithm
    }
  );
};

// Verify Access Token
export const verifyAccessToken = (token) => {
  try {
    return jwt.verify(token, jwtConfig.accessToken.secret);
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      throw new Error('Access token expired');
    }
    throw new Error('Invalid access token');
  }
};

// Verify Refresh Token
export const verifyRefreshToken = (token) => {
  try {
    return jwt.verify(token, jwtConfig.refreshToken.secret);
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      throw new Error('Refresh token expired');
    }
    throw new Error('Invalid refresh token');
  }
};

// Generate both tokens at once
export const generateTokenPair = (payload) => {
  const accessToken = generateAccessToken(payload);
  const refreshToken = generateRefreshToken(payload);
  
  return {
    accessToken,
    refreshToken
  };
};
