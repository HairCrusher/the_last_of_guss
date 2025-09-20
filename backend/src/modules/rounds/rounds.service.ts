import { QueryRunner, Repository } from "typeorm";
import { AppContext } from "../../utils/types";
import { RoundEntity } from "../../entities/RoundEntity";
import { RoundPlayerStatsEntity } from "../../entities/RoundPlayerStatsEntity";
import { UserEntity, UserRole } from "../../entities/UserEntity";
import { assert } from "../../utils/errors";

export type RoundLifecycleStatus = "cooldown" | "active" | "finished";

export interface RoundSummary {
  id: string;
  startAt: string;
  endAt: string;
  status: RoundLifecycleStatus;
  totalPoints: number;
  totalTaps: number;
  secondsUntilStart: number | null;
  secondsUntilFinish: number | null;
}

export interface ParticipantScore {
  userId: string;
  username: string;
  points: number;
  taps: number;
}

export interface RoundDetails extends RoundSummary {
  leaderboard: ParticipantScore[];
  winner: ParticipantScore | null;
  myScore: ParticipantScore;
}

export interface TapResult {
  roundId: string;
  taps: number;
  points: number;
  awardedPoints: number;
}

export class RoundService {
  private readonly roundRepo: Repository<RoundEntity>;
  private readonly statsRepo: Repository<RoundPlayerStatsEntity>;
  private readonly userRepo: Repository<UserEntity>;

  constructor(private readonly ctx: AppContext) {
    this.roundRepo = ctx.dataSource.getRepository(RoundEntity);
    this.statsRepo = ctx.dataSource.getRepository(RoundPlayerStatsEntity);
    this.userRepo = ctx.dataSource.getRepository(UserEntity);
  }

  async listRounds(): Promise<RoundSummary[]> {
    const now = new Date();
    const rounds = await this.roundRepo.find({
      order: { startAt: "DESC" },
    });

    return rounds.map((round) => this.mapRoundToSummary(round, now));
  }

  async createRound(requestingUserId: string): Promise<RoundSummary> {
    const user = await this.userRepo.findOne({
      where: { id: requestingUserId },
    });
    assert(user, 401, "User not found");
    assert(user!.role === UserRole.ADMIN, 403, "Only admins can create rounds");

    const now = new Date();
    const startAt = new Date(
      now.getTime() + this.ctx.env.cooldownDurationSeconds * 1000,
    );
    const endAt = new Date(
      startAt.getTime() + this.ctx.env.roundDurationSeconds * 1000,
    );

    const round = this.roundRepo.create({
      startAt,
      endAt,
      durationSeconds: this.ctx.env.roundDurationSeconds,
      cooldownSeconds: this.ctx.env.cooldownDurationSeconds,
      createdBy: user!,
      totalPoints: 0,
      totalTaps: 0,
    });

    const saved = await this.roundRepo.save(round);
    return this.mapRoundToSummary(saved);
  }

  async getRound(
    roundId: string,
    requestingUserId: string,
  ): Promise<RoundDetails> {
    const round = await this.roundRepo.findOne({
      where: { id: roundId },
      relations: {
        stats: {
          user: true,
        },
      },
    });

    assert(round, 404, "Round not found");

    const now = new Date();
    const summary = this.mapRoundToSummary(round!, now);

    const leaderboard = round!.stats
      .map<ParticipantScore>((stat) => ({
        userId: stat.user.id,
        username: stat.user.username,
        points: stat.points,
        taps: stat.taps,
      }))
      .sort((a, b) => {
        if (b.points !== a.points) {
          return b.points - a.points;
        }

        if (b.taps !== a.taps) {
          return b.taps - a.taps;
        }

        return a.username.localeCompare(b.username);
      });

    const myEntity = round!.stats.find(
      (stat) => stat.user.id === requestingUserId,
    );
    const requester =
      myEntity?.user ??
      (await this.userRepo.findOne({ where: { id: requestingUserId } }));
    assert(requester, 401, "User not found");

    const isNikita = requester!.role === UserRole.NIKITA;

    const myScore: ParticipantScore = {
      userId: requester!.id,
      username: requester!.username,
      points: isNikita ? 0 : (myEntity?.points ?? 0),
      taps: isNikita ? 0 : (myEntity?.taps ?? 0),
    };

    const winner =
      summary.status === "finished" && leaderboard.length > 0
        ? leaderboard[0]
        : null;

    return {
      ...summary,
      leaderboard,
      winner,
      myScore,
    };
  }

  async tap(roundId: string, userId: string): Promise<TapResult> {
    const queryRunner = this.ctx.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const user = await queryRunner.manager.findOne(UserEntity, {
        where: { id: userId },
      });
      assert(user, 401, "User not found");

      const round = await queryRunner.manager
        .createQueryBuilder(RoundEntity, "round")
        .setLock("pessimistic_write")
        .where("round.id = :roundId", { roundId })
        .getOne();

      assert(round, 404, "Round not found");

      const now = new Date();
      const status = this.mapRoundToSummary(round!, now).status;
      assert(status === "active", 409, "Round is not active");

      let stats = await this.lockStats(queryRunner, roundId, userId);

      if (!stats) {
        const created = queryRunner.manager.create(RoundPlayerStatsEntity, {
          round: round!,
          user: user!,
          taps: 0,
          points: 0,
        });

        await queryRunner.manager.save(created);
        stats = await this.lockStats(queryRunner, roundId, userId);
      }

      if (user!.role === UserRole.NIKITA) {
        await queryRunner.commitTransaction();
        await queryRunner.release();
        return {
          roundId,
          taps: 0,
          points: 0,
          awardedPoints: 0,
        };
      }

      assert(stats, 500, "Failed to load stats");

      const nextTapNumber = stats!.taps + 1;
      const isBonusTap = nextTapNumber % 11 === 0;
      const awardedPoints = isBonusTap ? 10 : 1;

      stats!.taps = nextTapNumber;
      stats!.points += awardedPoints;

      await queryRunner.manager.save(stats);

      round!.totalTaps += 1;
      round!.totalPoints += awardedPoints;

      await queryRunner.manager.save(round);

      await queryRunner.commitTransaction();
      await queryRunner.release();

      return {
        roundId,
        taps: stats!.taps,
        points: stats!.points,
        awardedPoints,
      };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      await queryRunner.release();
      throw error;
    }
  }

  private async lockStats(
    queryRunner: QueryRunner,
    roundId: string,
    userId: string,
  ): Promise<RoundPlayerStatsEntity | null> {
    return queryRunner.manager
      .createQueryBuilder(RoundPlayerStatsEntity, "stats")
      .setLock("pessimistic_write")
      .leftJoinAndSelect("stats.user", "user")
      .leftJoinAndSelect("stats.round", "round")
      .where("round.id = :roundId", { roundId })
      .andWhere("user.id = :userId", { userId })
      .getOne();
  }

  private mapRoundToSummary(
    round: RoundEntity,
    now: Date = new Date(),
  ): RoundSummary {
    const startAt = new Date(round.startAt);
    const endAt = new Date(round.endAt);

    let status: RoundLifecycleStatus;
    let secondsUntilStart: number | null = null;
    let secondsUntilFinish: number | null = null;

    if (now < startAt) {
      status = "cooldown";
      secondsUntilStart = Math.max(
        0,
        Math.ceil((startAt.getTime() - now.getTime()) / 1000),
      );
    } else if (now >= startAt && now <= endAt) {
      status = "active";
      secondsUntilFinish = Math.max(
        0,
        Math.ceil((endAt.getTime() - now.getTime()) / 1000),
      );
    } else {
      status = "finished";
    }

    return {
      id: round.id,
      startAt: startAt.toISOString(),
      endAt: endAt.toISOString(),
      status,
      totalPoints: round.totalPoints,
      totalTaps: round.totalTaps,
      secondsUntilStart,
      secondsUntilFinish,
    };
  }
}
