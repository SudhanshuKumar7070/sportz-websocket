process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";
import express from "express";
import { matchRouter } from "./src/routes/matches.route.js";
const app = express();

app.use(express.json());
app.use("/matches", matchRouter);
const port = 3000;

app.listen(port, () => {
  console.log(`app is listening on port:: ${port}`);
});
