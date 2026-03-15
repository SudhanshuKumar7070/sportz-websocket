import { MATCH_STATUS } from "../validation/matches.js";

export const getMatchStatus = (startTime, endTime, now = new Date()) => {
  const start = new Date(startTime);

  if (Number.isNaN(start.getTime())) return MATCH_STATUS.SCHEDULED;

  if (now < start) return MATCH_STATUS.SCHEDULED;

  if (endTime) {
    const end = new Date(endTime);
    if (!Number.isNaN(end.getTime()) && now > end) {
      return MATCH_STATUS.FINISHED;
    }
  }

  return MATCH_STATUS.LIVE;
};

export const syncMatchStatus = () => {};
