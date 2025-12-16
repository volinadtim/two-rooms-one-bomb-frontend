export interface RoundsSetup {
  // roundTimers: [number, number, number, number | null, number | null];
  rounds: {
    timer: number;
    hostages: number;
  }[];
}
