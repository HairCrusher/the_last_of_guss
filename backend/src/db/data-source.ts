import { DataSource } from "typeorm";
import { Environment } from "../config/env";
import { UserEntity } from "../entities/UserEntity";
import { RoundEntity } from "../entities/RoundEntity";
import { RoundPlayerStatsEntity } from "../entities/RoundPlayerStatsEntity";

export const createDataSource = (env: Environment): DataSource => {
  const dataSource = new DataSource({
    type: "postgres",
    url: env.DATABASE_URL,
    synchronize: env.ORM_SYNCHRONIZE,
    logging: false, // turn on for debugging
    entities: [UserEntity, RoundEntity, RoundPlayerStatsEntity],
  });

  return dataSource;
};
