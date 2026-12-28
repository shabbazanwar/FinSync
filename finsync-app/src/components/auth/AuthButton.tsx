export type AuthStage = "idle" | "checking" | "welcome" | "refused";

/** Submit button that narrows to a spinner, then draws a check or a cross. */
export function AuthButton({ stage, label }: { stage: AuthStage; label: string }) {
  return (
    <button
      type="submit"
      className="ui-login"
      data-stage={stage}
      disabled={stage !== "idle"}
      aria-busy={stage === "checking"}
    >
      <span className="ui-login-label">{label}</span>
      <svg className="ui-login-mark" viewBox="0 0 44 44" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle className="ui-login-ring" cx="22" cy="22" r="10" pathLength="1" />
        <path className="ui-login-check" d="M14 23l5.5 5.5L30 17" pathLength="1" />
        <path className="ui-login-cross" d="M16 16l12 12M28 16L16 28" pathLength="1" />
      </svg>
    </button>
  );
}
