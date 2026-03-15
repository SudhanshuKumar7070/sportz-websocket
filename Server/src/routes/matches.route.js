import { Router } from "express";
import { desc } from "drizzle-orm";
import { createMatchSchema, listMatchesQuerySchema } from "../validation/matches.js";
const router = Router();
import { db } from "../db/db.js";
import { matches } from "../db/schema.js";
import { getMatchStatus } from "../utils/match.status.js";
// fetching all matches
router.get("/fetchMatches", async (req, res) => {
    const maxLimit = 100;
    const parsedData = listMatchesQuerySchema.safeParse(req.query);
    if(!parsedData.success){
        console.log("error occured in fetching matches", parsedData.error);
        return res.status(400).json({ error: "missing or invalid data fields " });
    }
    const limit = Math.min(parsedData.data.limit ?? 50 , maxLimit);
  try {
    const  allMatches = await db.select().from(matches).limit(limit).orderBy(desc(matches.createdAt));
     return res.status(200).json({ allMatches });
  } catch (error) {
    console.log("error occured in fetching matches", error);
    return res.status(500).json({ error: error.message });
  }
});

// inserting matches to db

router.post("/insertMatch", async (req, res) => {
  const parsedData = createMatchSchema.safeParse(req.body);
  if (!parsedData.success) {
    console.log("error occured in inserting match", parsedData.error);
    return res.status(400).json({ error: "missing or invalid data fields " });
  }
  try {
    const [event] = await db
      .insert(matches)
      .values({
        ...parsedData.data,
        startTime: new Date(parsedData.data.startTime),
        endTime: parsedData.data.endTime
          ? new Date(parsedData.data.endTime)
          : undefined,
        homeScore: parsedData.data.homeScore ?? 0,
        awayScore: parsedData.data.awayScore ?? 0,
        status: getMatchStatus(
          parsedData.data.startTime,
          parsedData.data.endTime,
        ),
      })
      .returning();
    console.log("event inserted successfully", event);
    return res.status(201).json({ event });
  } catch (error) {
    console.log("error occured in inserting match", error);
    return res.status(500).json({ error: error.message });
  }
});

export const matchRouter = router;
