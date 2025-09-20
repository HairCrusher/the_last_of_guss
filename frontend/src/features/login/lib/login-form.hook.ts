import { useAuth } from "entities/user";
import { useCallback, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useApi, LoginResponse } from "shared/api";

export const useLoginForm = () => {
  const { login } = useAuth();
  const { post } = useApi();
  const navigate = useNavigate();
  const location = useLocation();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = useCallback(
    async (event: React.FormEvent) => {
      event.preventDefault();
      setError(null);

      if (!username.trim() || !password.trim()) {
        setError("Введите имя пользователя и пароль");
        return;
      }

      try {
        setIsSubmitting(true);
        const response = await post<
          LoginResponse,
          { username: string; password: string }
        >("/auth/login", { username, password }, { skipAuth: true });
        login(response);
        const redirectPath =
          (location.state as { from?: { pathname?: string } } | undefined)?.from
            ?.pathname ?? "/rounds";
        navigate(redirectPath, { replace: true });
      } catch (err) {
        setError(err instanceof Error ? err.message : "Не удалось войти");
      } finally {
        setIsSubmitting(false);
      }
    },
    [username, password, login, post, navigate, location],
  );

  return {
    username,
    password,
    error,
    isSubmitting,
    handleSubmit,
    setUsername,
    setPassword,
  };
};
