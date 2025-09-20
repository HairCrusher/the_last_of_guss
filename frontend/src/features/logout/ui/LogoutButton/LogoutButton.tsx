import { useAuth } from "entities/user";
import { useNavigate } from "react-router-dom";
import { SecondaryButton } from "shared/ui/SecondaryButton";

import styles from "./LogoutButton.module.scss";

export const LogoutButton = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  if (!user) {
    return null;
  }

  return (
    <div className={styles.wrapper}>
      <span className={styles.username}>{user.username}</span>
      <SecondaryButton onClick={handleLogout}>Выйти</SecondaryButton>
    </div>
  );
};
