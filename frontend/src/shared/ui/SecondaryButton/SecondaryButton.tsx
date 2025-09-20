import cn from "classnames";
import styles from "./SecondaryButton.module.scss";

type SecondaryButtonProps = React.PropsWithChildren &
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    reversed?: boolean;
  };

export const SecondaryButton: React.FC<SecondaryButtonProps> = ({
  children,
  reversed,
  ...props
}) => {
  return (
    <button
      className={cn(styles.button, { [styles.reversed]: reversed })}
      {...props}
    >
      {children}
    </button>
  );
};
