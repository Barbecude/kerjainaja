import { pgTable, text, timestamp, boolean, uuid } from "drizzle-orm/pg-core";

export const tasks = pgTable("tasks", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: text("title").notNull(),
  description: text("description"),
  reward: text("reward").notNull(),
  thumbnailUrl: text("thumbnail_url"),
  authorId: text("author_id"),
  authorName: text("author_name"),
  authorAvatar: text("author_avatar"),
  whatsapp: text("whatsapp").notNull(),
  category: text("category").notNull().default("lainnya"),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
