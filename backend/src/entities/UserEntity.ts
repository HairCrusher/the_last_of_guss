import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  Relation,
  UpdateDateColumn,
} from "typeorm";
import { RoundEntity } from "./RoundEntity";
import { RoundPlayerStatsEntity } from "./RoundPlayerStatsEntity";

export enum UserRole {
  ADMIN = "admin",
  SURVIVOR = "survivor",
  NIKITA = "nikita",
}

@Entity({ name: "users" })
export class UserEntity {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ type: "varchar", unique: true })
  username!: string;

  @Column({ name: "password_hash", type: "varchar" })
  passwordHash!: string;

  @Column({ type: "enum", enum: UserRole, enumName: "user_role_enum" })
  role!: UserRole;

  @OneToMany(() => RoundEntity, (round) => round.createdBy)
  createdRounds!: Relation<RoundEntity[]>;

  @OneToMany(() => RoundPlayerStatsEntity, (stats) => stats.user)
  roundStats!: Relation<RoundPlayerStatsEntity[]>;

  @CreateDateColumn({ name: "created_at" })
  createdAt!: Date;

  @UpdateDateColumn({ name: "updated_at" })
  updatedAt!: Date;
}
