import { User } from "../../entities/user";

export interface LoginResponse {
  token: string;
  user: User;
}
