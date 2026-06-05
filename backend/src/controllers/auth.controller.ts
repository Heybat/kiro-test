import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { userRepository } from '../repositories/user.repository';
import { env } from '../config/env';
import { AuthError } from '../utils/errors';

export async function login(req: Request, res: Response): Promise<void> {
  const { email, password } = req.body;

  const user = await userRepository.findByEmail(email);
  if (!user) throw new AuthError('Invalid email or password');

  const valid = await bcrypt.compare(password, user.password_hash);
  if (!valid) throw new AuthError('Invalid email or password');

  const token = jwt.sign(
    { userId: user.id, email: user.email, role: user.role },
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRES_IN } as any
  );

  res.json({ token });
}
