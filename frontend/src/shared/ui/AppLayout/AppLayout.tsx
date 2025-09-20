import type { FC, ReactNode } from "react";
import { Outlet } from "react-router-dom";
import styles from "./AppLayout.module.scss";

interface AppLayoutProps {
  headerRightSlot?: ReactNode;
  maxWidth?: string;
}

export const AppLayout: FC<AppLayoutProps> = ({
  headerRightSlot,
  maxWidth,
}) => {
  return (
    <div className={styles.container} style={{ maxWidth: maxWidth }}>
      <header className={styles.header}>
        <div>
          <h1>The Last of Guss</h1>
          <p className={styles.subtitle}>
            Сразитесь за титул лучшего тапера по гусю
          </p>
        </div>
        {headerRightSlot}
      </header>
      <main className={styles.content}>
        <Outlet />
      </main>
    </div>
  );
};
