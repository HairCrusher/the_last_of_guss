import { In } from 'typeorm';
import { AppContext } from '../../utils/types';
import { RoundEntity } from '../../entities/RoundEntity';
import { RoundPlayerStatsEntity } from '../../entities/RoundPlayerStatsEntity';
import { UserEntity, UserRole } from '../../entities/UserEntity';

export interface CleanupPayload {
  roundId?: string;
  userIds: string[];
}

export interface CleanupResult {
  removedRounds: number;
  removedUsers: number;
  removedStats: number;
}

export class AdminMaintenanceService {
  constructor(private readonly ctx: AppContext) {}

  async cleanupTestData(payload: CleanupPayload): Promise<CleanupResult> {
    const { roundId, userIds } = payload;

    return this.ctx.dataSource.transaction(async (manager) => {
      const roundRepo = manager.getRepository(RoundEntity);
      const userRepo = manager.getRepository(UserEntity);
      const statsRepo = manager.getRepository(RoundPlayerStatsEntity);

      let removedRounds = 0;
      let removedUsers = 0;
      let removedStats = 0;

      if (roundId) {
        const statsDeletion = await statsRepo
          .createQueryBuilder()
          .delete()
          .where('round_id = :roundId', { roundId })
          .execute();
        removedStats += statsDeletion.affected ?? 0;

        const roundDeletion = await roundRepo.delete({ id: roundId });
        removedRounds += roundDeletion.affected ?? 0;
      }

      if (userIds.length > 0) {
        const users = await userRepo.find({ where: { id: In(userIds) } });
        const deletableIds = users
          .filter((user) => user.role !== UserRole.ADMIN)
          .map((user) => user.id);

        if (deletableIds.length > 0) {
          const statsDeletion = await statsRepo
            .createQueryBuilder()
            .delete()
            .where('user_id IN (:...ids)', { ids: deletableIds })
            .execute();
          removedStats += statsDeletion.affected ?? 0;

          const deletion = await userRepo.delete(deletableIds);
          removedUsers += deletion.affected ?? 0;
        }
      }

      return { removedRounds, removedUsers, removedStats };
    });
  }
}
