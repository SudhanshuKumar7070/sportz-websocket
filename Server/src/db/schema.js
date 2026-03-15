import {
  pgTable,
  serial,
  varchar,
  integer,
  timestamp,
  pgEnum,
  jsonb,
} from "drizzle-orm/pg-core";

// Create match_status enum
export const matchStatusEnum = pgEnum("match_status", [
  "scheduled",
  "live",
  "finished",
]);

// Create matches table
export const matches = pgTable("matches", {
  id: serial("id").primaryKey(),
  sport: varchar("sport", { length: 255 }).notNull(),
  homeTeam: varchar("home_team", { length: 255 }).notNull(),
  awayTeam: varchar("away_team", { length: 255 }).notNull(),
  status: matchStatusEnum("status").default("scheduled").notNull(),
  startTime: timestamp("start_time").notNull(),
  endTime: timestamp("end_time"),
  homeScore: integer("home_score").default(0).notNull(),
  awayScore: integer("away_score").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Create commentary table
export const commentary = pgTable("commentary", {
  id: serial("id").primaryKey(),
  matchId: integer("match_id")
    .references(() => matches.id, { onDelete: "cascade" })
    .notNull(),
  minute: integer("minute"),
  sequence: integer("sequence"), // helps order events within the same minute
  period: varchar("period", { length: 50 }), // e.g., '1st Half', 'Q1', 'Overtime'
  eventType: varchar("event_type", { length: 100 }), // e.g., 'Goal', 'Foul', 'Substitution'
  actor: varchar("actor", { length: 255 }), // e.g., Player name
  team: varchar("team", { length: 255 }), // Which team this event relates to
  message: varchar("message", { length: 1000 }).notNull(), // The actual commentary text
  metadata: jsonb("metadata"), // Any additional event details
  tags: varchar("tags", { length: 255 }).array(), // e.g., ['#highlight', '#redcard']
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
