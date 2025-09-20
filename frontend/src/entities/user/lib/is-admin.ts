import { User } from "../model/types";

export const isAdmin = (user?: User | null) => {
  return user?.role === "admin";
};
