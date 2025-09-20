import { Repository } from "typeorm";
import { AppContext } from "../../utils/types";
import { UserEntity, UserRole } from "../../entities/UserEntity";
import {
  hashPassword,
  verifyPassword,
} from "../../infrastructure/passwordHasher";
import { AppError } from "../../utils/errors";

export class AuthService {
  private readonly userRepo: Repository<UserEntity>;

  constructor(private readonly ctx: AppContext) {
    this.userRepo = ctx.dataSource.getRepository(UserEntity);
  }

  async login(username: string, password: string): Promise<UserEntity> {
    const normalizedUsername = username.trim();

    if (!normalizedUsername) {
      throw new AppError(400, "Username is required");
    }

    const user = await this.userRepo.findOne({
      where: { username: normalizedUsername },
    });

    if (!user) {
      const passwordHash = await hashPassword(password);
      const role = this.resolveRole(normalizedUsername);

      const newUser = this.userRepo.create({
        username: normalizedUsername,
        passwordHash,
        role,
      });

      return this.userRepo.save(newUser);
    }

    const isPasswordValid = await verifyPassword(password, user.passwordHash);

    if (!isPasswordValid) {
      throw new AppError(401, "Invalid credentials");
    }

    return user;
  }

  private resolveRole(username: string): UserRole {
    const normalized = username.trim().toLowerCase();

    if (normalized === "admin") {
      return UserRole.ADMIN;
    }

    if (normalized === "nikita" || normalized === "никита") {
      return UserRole.NIKITA;
    }

    return UserRole.SURVIVOR;
  }
}
