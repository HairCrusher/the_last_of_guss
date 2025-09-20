import { PrimaryButton } from "shared/ui/PrimaryButton";
import styles from "./LoginForm.module.scss";
import { useLoginForm } from "../../lib/login-form.hook";

export const LoginForm = () => {
  const {
    handleSubmit,
    username,
    password,
    error,
    isSubmitting,
    setUsername,
    setPassword,
  } = useLoginForm();

  return (
    <form onSubmit={handleSubmit} className={styles.form}>
      <label className={styles.label}>
        Имя пользователя
        <input
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          placeholder="Введите имя"
          autoFocus
        />
      </label>
      <label className={styles.label}>
        Пароль
        <input
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="Введите пароль"
        />
      </label>
      {error && <div className={styles.error}>{error}</div>}
      <PrimaryButton type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Входим..." : "Войти"}
      </PrimaryButton>
    </form>
  );
};
