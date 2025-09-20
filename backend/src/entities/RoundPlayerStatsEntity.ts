import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Relation,
  UpdateDateColumn,
} from "typeorm";
import { RoundEntity } from "./RoundEntity";
import { UserEntity } from "./UserEntity";

@Entity({ name: "round_player_stats" })
@Index(["round", "user"], { unique: true })
export class RoundPlayerStatsEntity {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @ManyToOne(() => RoundEntity, (round) => round.stats, {
    nullable: false,
    onDelete: "CASCADE",
  })
  @JoinColumn({ name: "round_id" })
  round!: Relation<RoundEntity>;

  @ManyToOne(() => UserEntity, (user) => user.roundStats, {
    nullable: false,
    onDelete: "CASCADE",
  })
  @JoinColumn({ name: "user_id" })
  user!: Relation<UserEntity>;

  @Column({ type: "integer", default: () => "0" })
  taps!: number;

  @Column({ type: "integer", default: () => "0" })
  points!: number;

  @CreateDateColumn({ name: "created_at" })
  createdAt!: Date;

  @UpdateDateColumn({ name: "updated_at" })
  updatedAt!: Date;
}
