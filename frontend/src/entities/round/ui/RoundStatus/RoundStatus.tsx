import cn from "classnames";
import { statusLabel } from "entities/round/lib/format";
import { RoundStatus as RoundStatusType } from "entities/round/model/types";

import styles from "./RoundStatus.module.scss";

interface Props {
  status: RoundStatusType;
}

export const RoundStatus = ({ status }: Props) => {
  return (
    <span className={cn(styles.statusBadge, styles[status])}>
      {statusLabel(status)}
    </span>
  );
};
