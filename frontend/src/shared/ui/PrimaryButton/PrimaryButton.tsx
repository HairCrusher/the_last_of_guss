import styles from "./PrimaryButton.module.scss";

type PrimaryButtonProps = React.PropsWithChildren &
  React.ButtonHTMLAttributes<HTMLButtonElement>;

export const PrimaryButton: React.FC<PrimaryButtonProps> = ({
  children,
  ...props
}) => {
  return (
    <button className={styles.button} {...props}>
      {children}
    </button>
  );
};
