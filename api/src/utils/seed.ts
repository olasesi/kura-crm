import { User } from "../models/User";
import { Contact } from "../models/Contact";
import { connectDatabase } from "../config/database";
import { UserRole } from "../types";
import { logger } from "../config/logger";

const readSeedValue = (key: string, fallback: string): string => {
  const value = process.env[key];
  return value && value.length > 0 ? value : fallback;
};

const seed = async (): Promise<void> => {
  try {
    await connectDatabase();

    const adminEmail = readSeedValue("SEED_ADMIN_EMAIL", "admin@kura-crm.com");
    const adminExists = await User.findOne({ where: { email: adminEmail } });
    if (adminExists) {
      logger.info("Seed data already exists, skipping.");
      process.exit(0);
    }

    const admin = await User.create({
      firstName: "Super",
      lastName: "Admin",
      email: adminEmail,
      password: readSeedValue("SEED_ADMIN_PASSWORD", "Admin123!"),
      role: UserRole.ADMIN,
    } as any);

    const manager = await User.create({
      firstName: "Manager",
      lastName: "User",
      email: readSeedValue("SEED_MANAGER_EMAIL", "manager@kura-crm.com"),
      password: readSeedValue("SEED_MANAGER_PASSWORD", "Manager123!"),
      role: UserRole.MANAGER,
    } as any);

    const regularUser = await User.create({
      firstName: "Regular",
      lastName: "User",
      email: readSeedValue("SEED_USER_EMAIL", "user@kura-crm.com"),
      password: readSeedValue("SEED_USER_PASSWORD", "User123!"),
      role: UserRole.USER,
    } as any);

    await Contact.bulkCreate([
      { firstName: "Alice", lastName: "Johnson", email: "alice@example.com", phone: "+1111111111", company: "Acme Inc", createdBy: admin.id },
      { firstName: "Bob", lastName: "Smith", email: "bob@example.com", phone: "+1222222222", company: "Globex Corp", createdBy: manager.id },
      { firstName: "Carol", lastName: "Williams", email: "carol@example.com", phone: "+1333333333", company: "Initech", createdBy: regularUser.id },
    ] as any);

    logger.info("Seed data created successfully!");
    process.exit(0);
  } catch (error) {
    logger.error("Seed failed:", error);
    process.exit(1);
  }
};

seed();
