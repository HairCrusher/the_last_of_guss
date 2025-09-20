import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  Relation,
  UpdateDateColumn
} from 'typeorm';
import { UserEntity } from './UserEntity';
import { RoundPlayerStatsEntity } from './RoundPlayerStatsEntity';

@Entity({ name: 'rounds' })
export class RoundEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'start_at', type: 'timestamptz' })
  startAt!: Date;

  @Column({ name: 'end_at', type: 'timestamptz' })
  endAt!: Date;

  @Column({ name: 'duration_seconds', type: 'integer' })
  durationSeconds!: number;

  @Column({ name: 'cooldown_seconds', type: 'integer' })
  cooldownSeconds!: number;

  @Column({ name: 'total_points', type: 'integer', default: () => '0' })
  totalPoints!: number;

  @Column({ name: 'total_taps', type: 'integer', default: () => '0' })
  totalTaps!: number;

  @ManyToOne(() => UserEntity, (user) => user.createdRounds, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'created_by_id' })
  createdBy!: Relation<UserEntity>;

  @OneToMany(() => RoundPlayerStatsEntity, (stats) => stats.round)
  stats!: Relation<RoundPlayerStatsEntity[]>;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;
}
