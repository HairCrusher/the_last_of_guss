import { FastifyPluginAsync } from "fastify";
import { z } from "zod";
import { AppContext } from "../../utils/types";
import { AdminMaintenanceService } from "./admin.service";
import { UserRole } from "../../entities/UserEntity";
import { assert } from "../../utils/errors";

const cleanupSchema = z.object({
  roundId: z.string().uuid().optional(),
  userIds: z.array(z.string().uuid()).optional().default([]),
});

export const adminRoutes: FastifyPluginAsync<{ ctx: AppContext }> = async (
  app,
  opts,
) => {
  const service = new AdminMaintenanceService(opts.ctx);

  app.post(
    "/test-data/cleanup",
    { preHandler: [app.authenticate] },
    async (request) => {
      assert(
        request.user.role === UserRole.ADMIN,
        403,
        "Only admins can run maintenance tasks",
      );

      const parsed = cleanupSchema.safeParse(request.body);
      assert(parsed.success, 400, "Invalid payload");

      return service.cleanupTestData({
        roundId: parsed!.data!.roundId,
        userIds: parsed!.data!.userIds,
      });
    },
  );
};
