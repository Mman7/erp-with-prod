import { prisma } from "../../config/database.js";

export const authRepository = {
  findByEmail(email: string) {
    return prisma.user.findUnique({ where: { email } });
  },

  findById(id: string) {
    return prisma.user.findUnique({ where: { id } });
  },

  create(email: string, passwordHash: string) {
    return prisma.user.create({
      data: { email, password: passwordHash },
    });
  },
};
