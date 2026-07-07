// import { useEffect, useRef, useState, useCallback } from "react";
// import { toast } from "sonner";
// import { useWallet } from "@/context/WalletContext";
// import { useSocket } from "@/context/SocketContext";

// /**
//  * SessionTimer
//  * ------------
//  * Drives the countdown + color/blink rules for a live paid chat/call session,
//  * and locks the astrologer for other users during the final stretch.
//  *
//  * COLOR RULES (as specified):
//  *  1. >= 5 min left AND wallet has money      -> GREEN
//  *  2. >= 5 min left AND wallet balance is low
//  *     ("fixed"/limited money)                 -> ORANGE
//  *  3. < 1 min left:
//  *        - wallet has NO money                -> RED (and blinking dark red)
//  *        - wallet still HAS money             -> GREEN + "continue?" prompt
//  *  4. Critical (no money, <1 min)              -> blinking dark red
//  *  5. Timer hits 0                             -> ask user to recharge + leave feedback
//  *  6. Last <= 2 minutes                        -> astrologer window locked for other users
//  *
//  * NOTIFICATIONS:
//  *  - a reminder toast every 3 minutes (180s) of elapsed time
//  *  - a reminder toast every 50 seconds of elapsed time
//  *
//  * Backend socket events used (rename in one place if Arnab's names differ):
//  *   emit  "astrologer:lock"    { astrologerId }
//  *   emit  "astrologer:unlock"  { astrologerId }
//  */

// export type TimerColor = "green" | "orange" | "red" | "red-blink";

// interface SessionTimerProps {
//   astrologerId: string;
//   initialSeconds: number;
//   onExpire: () => void;
//   onRequestContinue?: () => void;
//   className?: string;
// }

// const LOCK_THRESHOLD_SECONDS = 120; // last 2 minutes
// const CRITICAL_THRESHOLD_SECONDS = 60; // last 1 minute
// const NOTIFY_EVERY_LONG = 180; // 3 minutes
// const NOTIFY_EVERY_SHORT = 50; // 50 seconds

// export default function SessionTimer({
//   astrologerId,
//   initialSeconds,
//   onExpire,
//   onRequestContinue,
//   className = "",
// }: SessionTimerProps) {
//   const { balance, isLowBalance } = useWallet();
//   const { socket } = useSocket();

//   const [timeLeft, setTimeLeft] = useState(initialSeconds);
//   const hasLockedRef = useRef(false);
//   const hasExpiredRef = useRef(false);
//   const hasAskedContinueRef = useRef(false);
//   const elapsedRef = useRef(0);
//   const lastLongNotifyRef = useRef(0);
//   const lastShortNotifyRef = useRef(0);

//   const lockAstrologer = useCallback(() => {
//     if (hasLockedRef.current) return;
//     hasLockedRef.current = true;
//     socket?.emit("astrologer:lock", { astrologerId });
//   }, [astrologerId, socket]);

//   const unlockAstrologer = useCallback(() => {
//     if (!hasLockedRef.current) return;
//     hasLockedRef.current = false;
//     socket?.emit("astrologer:unlock", { astrologerId });
//   }, [astrologerId, socket]);

//   // Main countdown tick
//   useEffect(() => {
//     const interval = setInterval(() => {
//       setTimeLeft((prev) => {
//         if (prev <= 1) {
//           clearInterval(interval);
//           return 0;
//         }
//         return prev - 1;
//       });
//       elapsedRef.current += 1;
//     }, 1000);

//     return () => clearInterval(interval);
//   }, []);

//   // Notifications every 3 min / every 50 sec of elapsed time
//   useEffect(() => {
//     const elapsed = elapsedRef.current;

//     if (elapsed - lastLongNotifyRef.current >= NOTIFY_EVERY_LONG) {
//       lastLongNotifyRef.current = elapsed;
//       toast.info(`Session running — ${Math.ceil(timeLeft / 60)} min left.`);
//     }
//     if (elapsed - lastShortNotifyRef.current >= NOTIFY_EVERY_SHORT) {
//       lastShortNotifyRef.current = elapsed;
//       toast.message(`${timeLeft}s remaining in this session.`);
//     }
//   }, [timeLeft]);

//   // Lock astrologer window during the final 2 minutes
//   useEffect(() => {
//     if (timeLeft <= LOCK_THRESHOLD_SECONDS && timeLeft > 0) {
//       lockAstrologer();
//     }
//   }, [timeLeft, lockAstrologer]);

//   // Last-minute "continue?" prompt when balance is still available
//   useEffect(() => {
//     if (
//       timeLeft > 0 &&
//       timeLeft <= CRITICAL_THRESHOLD_SECONDS &&
//       balance > 0 &&
//       !hasAskedContinueRef.current
//     ) {
//       hasAskedContinueRef.current = true;
//       toast("Session ending soon", {
//         description: "Would you like to continue this consultation?",
//         action: {
//           label: "Continue",
//           onClick: () => onRequestContinue?.(),
//         },
//       });
//     }
//   }, [timeLeft, balance, onRequestContinue]);

//   // Expiry - recharge + feedback flow, and unlock astrologer
//   useEffect(() => {
//     if (timeLeft === 0 && !hasExpiredRef.current) {
//       hasExpiredRef.current = true;
//       unlockAstrologer();
//       onExpire();
//     }
//   }, [timeLeft, unlockAstrologer, onExpire]);

//   // Always unlock if component unmounts mid-session (user navigates away)
//   useEffect(() => {
//     return () => unlockAstrologer();
//   }, [unlockAstrologer]);

//   const getColor = (): TimerColor => {
//     const noMoney = balance <= 0;

//     if (timeLeft <= CRITICAL_THRESHOLD_SECONDS) {
//       return noMoney ? "red-blink" : "green";
//     }
//     if (timeLeft <= LOCK_THRESHOLD_SECONDS && noMoney) {
//       return "red";
//     }
//     return isLowBalance ? "orange" : "green";
//   };

//   const color = getColor();

//   const colorClasses: Record<TimerColor, string> = {
//     green: "bg-green-50 text-green-600 border-green-200",
//     orange: "bg-orange-50 text-orange-500 border-orange-200",
//     red: "bg-red-50 text-red-600 border-red-200",
//     "red-blink": "bg-red-100 text-red-700 border-red-300 animate-pulse",
//   };

//   const minutes = Math.floor(timeLeft / 60);
//   const seconds = timeLeft % 60;

//   return (
//     <div className={`px-4 py-2 rounded-lg border ${colorClasses[color]} ${className}`}>
//       <p className="text-xs text-gray-500">Time Left</p>
//       <p className="font-bold">
//         {minutes}:{seconds.toString().padStart(2, "0")}
//       </p>
//     </div>
//   );
// }



import { useEffect, useRef, useState, useCallback, useMemo } from "react";
import { toast } from "sonner";
import { useWallet } from "@/context/WalletContext";
import { useSocket } from "@/context/SocketContext";


export type TimerColor = "green" | "orange" | "red" | "red-blink";

interface SessionTimerProps {
  astrologerId: string;
  initialSeconds: number;
  onExpire: () => void;
  onRequestContinue?: () => void;
  className?: string;
}

const LOCK_THRESHOLD_SECONDS = 120; // last 2 minutes
const CRITICAL_THRESHOLD_SECONDS = 60; // last 1 minute
const NOTIFY_EVERY_LONG = 180; // 3 minutes
const NOTIFY_EVERY_SHORT = 50; // 50 seconds
const EXTEND_BLOCK_SECONDS = 60; // paid extension granted per minute while wallet has balance


const formatTime = (totalSeconds: number): string => {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
};

const STATE_META: Record<
  TimerColor,
  { icon: string; iconBg: string; iconText: string; border: string; actionBtn: string }
> = {
  green: {
    icon: "✅",
    iconBg: "bg-green-100",
    iconText: "text-green-600",
    border: "border-green-500",
    actionBtn: "bg-green-600 hover:bg-green-700",
  },
  orange: {
    icon: "⚠️",
    iconBg: "bg-orange-100",
    iconText: "text-orange-500",
    border: "border-orange-500",
    actionBtn: "bg-orange-500 hover:bg-orange-600",
  },
  red: {
    icon: "⏳",
    iconBg: "bg-red-100",
    iconText: "text-red-600",
    border: "border-red-500",
    actionBtn: "bg-red-600 hover:bg-red-700",
  },
  "red-blink": {
    icon: "🔴",
    iconBg: "bg-red-100",
    iconText: "text-red-700",
    border: "border-red-600",
    actionBtn: "bg-red-600 hover:bg-red-700",
  },
};

export default function SessionTimer({
  astrologerId,
  initialSeconds,
  onExpire,
  onRequestContinue,
  className = "",
}: SessionTimerProps) {
  const { balance, isLowBalance } = useWallet();
  const { socket } = useSocket();

  const [timeLeft, setTimeLeft] = useState(initialSeconds);
  const hasLockedRef = useRef(false);
  const hasExpiredRef = useRef(false);
  const hasAskedContinueRef = useRef(false);
  const elapsedRef = useRef(0);
  const lastLongNotifyRef = useRef(0);
  const lastShortNotifyRef = useRef(0);

  const lockAstrologer = useCallback(() => {
    if (hasLockedRef.current) return;
    hasLockedRef.current = true;
    socket?.emit("astrologer:lock", { astrologerId });
  }, [astrologerId, socket]);

  const unlockAstrologer = useCallback(() => {
    if (!hasLockedRef.current) return;
    hasLockedRef.current = false;
    socket?.emit("astrologer:unlock", { astrologerId });
  }, [astrologerId, socket]);

  const color = useMemo<TimerColor>(() => {
    const noMoney = balance <= 0;

    if (timeLeft <= CRITICAL_THRESHOLD_SECONDS) {
      return noMoney ? "red-blink" : "green";
    }
    if (timeLeft <= LOCK_THRESHOLD_SECONDS && noMoney) {
      return "red";
    }
    return isLowBalance ? "orange" : "green";
  }, [timeLeft, balance, isLowBalance]);

  const statusLabel = useMemo(() => {
    const noMoney = balance <= 0;

    if (timeLeft === 0) return "Session ended";
    if (timeLeft <= CRITICAL_THRESHOLD_SECONDS) {
      return noMoney
        ? "No balance — session ending!"
        : "Ending soon — continue?";
    }
    if (timeLeft <= LOCK_THRESHOLD_SECONDS && noMoney) {
      return "Low time — add money soon";
    }
    if (isLowBalance) return "Balance low — recharge soon";
    return "Free session active";
  }, [timeLeft, balance, isLowBalance]);

  const isLocked = timeLeft <= LOCK_THRESHOLD_SECONDS && timeLeft > 0;

 
  const showColoredPopup = useCallback(
    (
      title: string,
      opts?: {
        description?: string;
        state?: TimerColor;
        action?: { label: string; onClick: () => void };
      }
    ) => {
      const state = opts?.state ?? color;
      const meta = STATE_META[state];

      toast.custom((id) => (
        <div
          className={`bg-white rounded-2xl shadow-lg border-l-4 ${meta.border} p-4 flex gap-3 items-start w-full max-w-sm`}
        >
          <div
            className={`w-9 h-9 rounded-full flex items-center justify-center text-base shrink-0 ${meta.iconBg} ${meta.iconText}`}
          >
            {meta.icon}
          </div>

          <div className="flex-1 min-w-0">
            <p className="font-semibold text-sm text-gray-800">{title}</p>
            {opts?.description && (
              <p className="text-xs text-gray-500 mt-0.5">{opts.description}</p>
            )}

            {opts?.action && (
              <button
                onClick={() => {
                  opts.action!.onClick();
                  toast.dismiss(id);
                }}
                className={`mt-2 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition ${meta.actionBtn}`}
              >
                {opts.action.label}
              </button>
            )}
          </div>

          <button
            onClick={() => toast.dismiss(id)}
            className="text-gray-300 hover:text-gray-500 text-sm leading-none shrink-0"
            aria-label="Dismiss"
          >
            ✕
          </button>
        </div>
      ));
    },
    [color]
  );

  // Main countdown tick
  useEffect(() => {
    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
      elapsedRef.current += 1;
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // On-screen popups: every 3 min / every 50 sec of elapsed time
  useEffect(() => {
    const elapsed = elapsedRef.current;

    if (elapsed - lastLongNotifyRef.current >= NOTIFY_EVERY_LONG) {
      lastLongNotifyRef.current = elapsed;
      showColoredPopup(`Session running — ${Math.ceil(timeLeft / 60)} min left`, {
        description: statusLabel,
      });
    }
    if (elapsed - lastShortNotifyRef.current >= NOTIFY_EVERY_SHORT) {
      lastShortNotifyRef.current = elapsed;
      showColoredPopup(`${formatTime(timeLeft)} remaining in this session`, {
        description: statusLabel,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeLeft]);

  // Lock astrologer window during the final 2 minutes
  useEffect(() => {
    if (timeLeft <= LOCK_THRESHOLD_SECONDS && timeLeft > 0) {
      lockAstrologer();
    }
  }, [timeLeft, lockAstrologer]);

  // Last-minute "continue?" popup when balance is still available
  useEffect(() => {
    if (
      timeLeft > 0 &&
      timeLeft <= CRITICAL_THRESHOLD_SECONDS &&
      balance > 0 &&
      !hasAskedContinueRef.current
    ) {
      hasAskedContinueRef.current = true;
      showColoredPopup("Session ending soon", {
        description: "Would you like to continue this consultation?",
        state: "green",
        action: {
          label: "Continue",
          onClick: () => onRequestContinue?.(),
        },
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeLeft, balance, onRequestContinue]);


  useEffect(() => {
    if (timeLeft !== 0 || hasExpiredRef.current) return;

    if (balance > 0) {
      socket?.emit("session:extend", { astrologerId });
      showColoredPopup("Continuing session", {
        description: "Deducting the next minute from your wallet balance.",
        state: "orange",
      });
      setTimeLeft(EXTEND_BLOCK_SECONDS);
      return;
    }

    hasExpiredRef.current = true;
    unlockAstrologer();
    showColoredPopup("Your session has ended", {
      description: "Add money to keep talking, or share your feedback.",
      state: "red-blink",
    });
    onExpire();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeLeft, balance, unlockAstrologer, onExpire, socket, astrologerId]);

  // Always unlock if component unmounts mid-session (user navigates away)
  useEffect(() => {
    return () => unlockAstrologer();
  }, [unlockAstrologer]);

  const colorClasses: Record<TimerColor, string> = {
    green: "bg-green-50 text-green-600 border-green-200",
    orange: "bg-orange-50 text-orange-500 border-orange-200",
    red: "bg-red-50 text-red-600 border-red-200",
    "red-blink": "bg-red-100 text-red-700 border-red-300 animate-pulse",
  };

  return (
    <div className={`px-5 py-3 rounded-xl border-2 shadow-sm min-w-[150px] ${colorClasses[color]} ${className}`}>
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs text-gray-500">Time Left</p>
        {isLocked && (
          <span
            className="flex items-center gap-1 text-[10px] font-semibold text-gray-500"
            title="This session is private for the last 2 minutes — the astrologer is locked for other users."
          >
            🔒 Locked
          </span>
        )}
      </div>
      <p className="font-bold text-xl tracking-wide">{formatTime(timeLeft)}</p>
      <p className="text-[11px] mt-0.5 leading-tight">{statusLabel}</p>
    </div>
  );
}
