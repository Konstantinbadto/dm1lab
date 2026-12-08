import dotenv from 'dotenv';
dotenv.config();

const secret = process.env.JWT_SECRET ?? '';
if (secret.length < 32) {
  throw new Error('JWT_SECRET must contain at least 32 characters');
}

export const config = {
  port: Number(process.env.PORT ?? 3000),
  databaseUrl: process.env.DATABASE_URL ?? 'postgresql://postgres:postgres@localhost:5432/collection_tracker',
  jwtSecret: secret,
  jwtTtl: Number(process.env.JWT_TTL ?? 3600),
  bcryptRounds: Number(process.env.BCRYPT_ROUNDS ?? 12)
};