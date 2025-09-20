import { FastifyPluginAsync } from "fastify";
import { z } from "zod";
import { RoundService } from "./rounds.service";
import { AppContext } from "../../utils/types";
import { assert } from "../../utils/errors";

const roundIdParamSchema = z.object({
  roundId: z.string().uuid("Invalid round id"),
});

export const roundRoutes: FastifyPluginAsync<{ ctx: AppContext }> = async (
  app,
  opts,
) => {
  const service = new RoundService(opts.ctx);

  app.get("/", { preHandler: [app.authenticate] }, async (request) => {
    return service.listRounds();
  });

  app.post("/", { preHandler: [app.authenticate] }, async (request, reply) => {
    const userId = request.user.sub;
    const round = await service.createRound(userId);
    reply.code(201).send(round);
  });

  app.get("/:roundId", { preHandler: [app.authenticate] }, async (request) => {
    const parseResult = roundIdParamSchema.safeParse(request.params);
    assert(parseResult.success, 400, "Invalid round id");
    return service.getRound(parseResult.data!.roundId, request.user.sub);
  });

  app.post(
    "/:roundId/tap",
    { preHandler: [app.authenticate] },
    async (request) => {
      const parseResult = roundIdParamSchema.safeParse(request.params);
      assert(parseResult.success, 400, "Invalid round id");
      return service.tap(parseResult.data!.roundId, request.user.sub);
    },
  );
};
