export const PACE_OPTIONS = ["Easy jog", "Steady", "Push"] as const;

export type PaceOption = (typeof PACE_OPTIONS)[number];

/** @deprecated Prefer PaceOption — kept so older store rows still type-check during rename. */
export type RunnerType = PaceOption;

export const RUNNER_TYPES = PACE_OPTIONS;

export const REGISTRATION_STATUSES = ["pending", "approved", "rejected"] as const;

export type RegistrationStatus = (typeof REGISTRATION_STATUSES)[number];

export type Registration = {
  id: string;
  eventId: string;
  userId: string;
  name: string;
  email: string;
  company: string;
  runnerType: PaceOption;
  status: RegistrationStatus;
  createdAt: string;
};

export function isRunnerType(value: unknown): value is PaceOption {
  return (
    typeof value === "string" &&
    (PACE_OPTIONS as readonly string[]).includes(value)
  );
}
