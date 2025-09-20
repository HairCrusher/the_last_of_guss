import type { FC, PropsWithChildren } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { useAuth } from "entities/user";
import { LoginPage } from "pages/LoginPage";
import { RoundsListPage } from "pages/RoundsListPage";
import { RoundPage } from "pages/RoundPage/RoundPage";
import { AppLayout } from "shared/ui/AppLayout";
import { LogoutButton } from "features/logout";

const RequireAuth: FC<PropsWithChildren> = ({ children }) => {
  const { token } = useAuth();
  const location = useLocation();

  if (!token) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
};

export const App: FC = () => {
  const { token } = useAuth();

  return (
    <Routes>
      <Route
        path="/login"
        element={
          token ? (
            <Navigate to="/rounds" replace />
          ) : (
            <AppLayout maxWidth="420px" />
          )
        }
      >
        <Route index element={<LoginPage />} />
      </Route>
      <Route
        path="/"
        element={
          <RequireAuth>
            <AppLayout headerRightSlot={<LogoutButton />} />
          </RequireAuth>
        }
      >
        <Route index element={<Navigate to="/rounds" replace />} />
        <Route path="rounds" element={<RoundsListPage />} />
        <Route path="rounds/:roundId" element={<RoundPage />} />
      </Route>
      <Route
        path="*"
        element={<Navigate to={token ? "/rounds" : "/login"} replace />}
      />
    </Routes>
  );
};

export default App;
