import { FC, ReactNode, useState } from "react";
import styles from "./GooseArea.module.scss";
import goose from "./goose.png";
import cn from "classnames";

interface Props {
  active?: boolean;
  bottomSlot: ReactNode;
  onGooseClick?: () => void;
}

export const GooseArea: FC<Props> = (props) => {
  const { bottomSlot, active, onGooseClick } = props;
  const [isShaking, setIsShaking] = useState(false);

  const handleGooseClick = () => {
    if (active) {
      setIsShaking(true);
      onGooseClick?.();

      // Сбрасываем анимацию тряски через 500ms
      setTimeout(() => {
        setIsShaking(false);
      }, 500);
    }
  };

  return (
    <div className={cn(styles.wrapper, active && styles.active)}>
      <img
        className={cn(styles.goose, isShaking && styles.shake)}
        src={goose}
        alt="Goose"
        onClick={handleGooseClick}
      />
      {bottomSlot && <div className={styles.bottomSlot}>{bottomSlot}</div>}
    </div>
  );
};
