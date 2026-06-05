import { User } from '../models/User';

export class UserRepository {
  async findByEmail(email: string): Promise<User | null> {
    return User.findOne({ where: { email: email.toLowerCase().trim() } });
  }
}

export const userRepository = new UserRepository();
