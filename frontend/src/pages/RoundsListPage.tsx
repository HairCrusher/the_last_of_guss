import { RoundsListWidget } from "widgets/RoundsListWidget";
import { CreateRoundButton } from "features/create-round";

export const RoundsListPage = () => {
  return (
    <div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "1.5rem",
        }}
      >
        <h2 style={{ margin: 0 }}>Список раундов</h2>
        <CreateRoundButton />
      </div>
      <RoundsListWidget />
    </div>
  );
};
