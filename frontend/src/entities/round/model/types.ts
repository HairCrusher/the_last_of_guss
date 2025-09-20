export type RoundStatus = 'cooldown' | 'active' | 'finished';

export interface RoundSummary {
  id: string;
  startAt: string;
  endAt: string;
  status: RoundStatus;
  totalPoints: number;
  totalTaps: number;
  secondsUntilStart: number | null;
  secondsUntilFinish: number | null;
}

export interface ParticipantScore {
  userId: string;
  username: string;
  points: number;
  taps: number;
}

export interface RoundDetails extends RoundSummary {
  leaderboard: ParticipantScore[];
  winner: ParticipantScore | null;
  myScore: ParticipantScore;
}

export interface TapResult {
  roundId: string;
  taps: number;
  points: number;
  awardedPoints: number;
}
