import { eq } from "drizzle-orm";
import { db, pool } from "./db/db.js";
import { matches, commentary } from "./db/schema.js";

async function main() {
  // Required to bypass node-postgres self signed cert error
  process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";

  try {
    console.log("Performing CRUD operations for Sports App...");

    // CREATE: Insert a new match
    const [newMatch] = await db
      .insert(matches)
      .values({
        sport: "Football",
        homeTeam: "Real Madrid",
        awayTeam: "Barcelona",
        startTime: new Date(),
        status: "scheduled",
      })
      .returning();

    if (!newMatch) throw new Error("Failed to create match");
    console.log("✅ CREATE: New match created:", newMatch);

    // READ: Select the match
    const foundMatch = await db
      .select()
      .from(matches)
      .where(eq(matches.id, newMatch.id));
    console.log("✅ READ: Found match:", foundMatch[0]);

    // UPDATE: Change the match score
    const [updatedMatch] = await db
      .update(matches)
      .set({ homeScore: 1, status: "live" })
      .where(eq(matches.id, newMatch.id))
      .returning();

    console.log("✅ UPDATE: Match updated:", updatedMatch);

    // CREATE: Add a commentary event
    const [newCommentary] = await db
      .insert(commentary)
      .values({
        matchId: newMatch.id,
        minute: 12,
        eventType: "Goal",
        team: "Real Madrid",
        actor: "Vinicius Jr",
        message: "GOAL! Vinicius Jr scores a brilliant goal for Real Madrid!",
      })
      .returning();

    console.log("✅ CREATE: Commentary added:", newCommentary);

    // DELETE: Remove the match
    // Cascade delete handles removing the commentary as well.
    await db.delete(matches).where(eq(matches.id, newMatch.id));
    console.log("✅ DELETE: Match and associated commentary deleted.");

    console.log("\nCRUD operations completed successfully.");
  } catch (error) {
    console.error("❌ Error performing CRUD operations:", error);
    process.exit(1);
  } finally {
    if (pool) {
      await pool.end();
      console.log("Database pool closed.");
    }
  }
}

main();
