import { useMutation, useQueryClient } from "@tanstack/react-query";
import { RoundSummary } from "entities/round";
import { isAdmin, useAuth } from "entities/user";
import { useNavigate } from "react-router-dom";
import { useApi } from "shared/api";
import { PrimaryButton } from "shared/ui/PrimaryButton";

export const CreateRoundButton = () => {
  const { post } = useApi();
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const createRoundMutation = useMutation({
    mutationFn: () => post<RoundSummary>("/rounds", {}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["rounds"] });
    },
  });

  const handleCreateRound = async () => {
    try {
      const round = await createRoundMutation.mutateAsync();
      navigate(`/rounds/${round.id}`);
    } catch (err) {
      const errorText =
        err instanceof Error ? err.message : "Не удалось создать раунд";
      alert(errorText);
    }
  };

  const isAdminUser = isAdmin(user);

  if (!isAdminUser) {
    return null;
  }

  return (
    <PrimaryButton
      onClick={handleCreateRound}
      disabled={createRoundMutation.isPending}
    >
      {createRoundMutation.isPending ? "Создаём..." : "Создать раунд"}
    </PrimaryButton>
  );
};
