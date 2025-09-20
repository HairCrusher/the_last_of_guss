import { DataSource } from 'typeorm';
import { Environment } from '../config/env';

export interface AppContext {
  dataSource: DataSource;
  env: Environment;
}
