import { FastifyPluginAsync } from "fastify";
import "@fastify/jwt";
import { z } from "zod";
import { AuthService } from "./auth.service";
import { AppContext } from "../../utils/types";

const loginSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});

export const authRoutes: FastifyPluginAsync<{ ctx: AppContext }> = async (
  app,
  opts,
) => {
  const service = new AuthService(opts.ctx);

  app.post("/login", async (request, reply) => {
    const parsed = loginSchema.safeParse(request.body);

    if (!parsed.success) {
      reply.code(400).send({
        message: "Invalid payload",
        issues: parsed.error.flatten(),
      });
      return;
    }

    const user = await service.login(
      parsed.data.username,
      parsed.data.password,
    );
    const token = app.jwt.sign({
      sub: user.id,
      role: user.role,
      username: user.username,
    });

    reply.send({
      token,
      user: {
        id: user.id,
        username: user.username,
        role: user.role,
      },
    });
  });
};
