// "use client";

// import { useRef, ClipboardEvent, KeyboardEvent } from "react";

// interface OtpInputProps {
//   value: string;
//   onChange: (value: string) => void;
//   error?: string;
//   disabled?: boolean;
// }

// export function OtpInput({ value, onChange, error, disabled }: OtpInputProps) {
//   const inputsRef = useRef<(HTMLInputElement | null)[]>([]);
//   const digits = value.split("").slice(0, 6);
//   const emptyCount = 6 - digits.length;

//   function handleChange(index: number, char: string) {
//     if (!/^\d$/.test(char)) return;
//     const newDigits = [...digits];
//     newDigits[index] = char;
//     const newValue = newDigits.join("");
//     onChange(newValue);
//     if (index < 5) {
//       inputsRef.current[index + 1]?.focus();
//     }
//   }

//   function handleKeyDown(index: number, e: KeyboardEvent<HTMLInputElement>) {
//     if (e.key === "Backspace") {
//       e.preventDefault();
//       if (digits[index]) {
//         const newDigits = [...digits];
//         newDigits[index] = "";
//         onChange(newDigits.join(""));
//       } else if (index > 0) {
//         inputsRef.current[index - 1]?.focus();
//       }
//     }
//   }

//   function handlePaste(e: ClipboardEvent<HTMLInputElement>) {
//     e.preventDefault();
//     const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
//     if (pasted) {
//       onChange(pasted);
//       const focusIndex = Math.min(pasted.length, 5);
//       inputsRef.current[focusIndex]?.focus();
//     }
//   }

//   return (
//     <div className="space-y-2">
//       <div className="flex gap-2 justify-center">
//         {Array.from({ length: 6 }).map((_, i) => {
//           const isFilled = i < digits.length;
//           return (
//             <input
//               key={i}
//               ref={(el) => {
//                 inputsRef.current[i] = el;
//               }}
//               type="text"
//               inputMode="numeric"
//               autoComplete="one-time-code"
//               maxLength={1}
//               value={digits[i] || ""}
//               disabled={disabled}
//               onPaste={i === 0 ? handlePaste : undefined}
//               onChange={(e) => handleChange(i, e.target.value)}
//               onKeyDown={(e) => handleKeyDown(i, e)}
//               className={`
//                 h-11 w-9 rounded-lg border text-center text-lg font-semibold
//                 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-ring
//                 sm:h-12 sm:w-10
//                 ${
//                   isFilled
//                     ? "border-primary bg-primary-light"
//                     : "border-border"
//                 }
//                 ${disabled ? "bg-border-light cursor-not-allowed" : ""}
//                 ${error ? "border-error" : ""}
//               `}
//               aria-label={`Digit ${i + 1}`}
//             />
//           );
//         })}
//       </div>
//       {error && <p className="text-center text-sm text-error">{error}</p>}
//     </div>
//   );
// }

"use client";

import { useRef, ClipboardEvent, KeyboardEvent } from "react";

interface OtpInputProps {
  value: string;
  onChange: (value: string) => void;
  error?: string;
  disabled?: boolean;
}

export function OtpInput({ value, onChange, error, disabled }: OtpInputProps) {
  const inputsRef = useRef<(HTMLInputElement | null)[]>([]);
  const digits = value.split("").slice(0, 6);
  const emptyCount = 6 - digits.length;

  function handleChange(index: number, char: string) {
    if (!/^\d$/.test(char)) return;
    const newDigits = [...digits];
    newDigits[index] = char;
    const newValue = newDigits.join("");
    onChange(newValue);
    if (index < 5) {
      inputsRef.current[index + 1]?.focus();
    }
  }

  function handleKeyDown(index: number, e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Backspace") {
      e.preventDefault();
      if (digits[index]) {
        const newDigits = [...digits];
        newDigits[index] = "";
        onChange(newDigits.join(""));
      } else if (index > 0) {
        inputsRef.current[index - 1]?.focus();
      }
    }
  }

  function handlePaste(e: ClipboardEvent<HTMLInputElement>) {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (pasted) {
      onChange(pasted);
      const focusIndex = Math.min(pasted.length, 5);
      inputsRef.current[focusIndex]?.focus();
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex gap-2.5 justify-center sm:gap-3">
        {Array.from({ length: 6 }).map((_, i) => {
          const isFilled = i < digits.length;
          return (
            <input
              key={i}
              ref={(el) => {
                inputsRef.current[i] = el;
              }}
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={1}
              value={digits[i] || ""}
              disabled={disabled}
              onPaste={i === 0 ? handlePaste : undefined}
              onChange={(e) => handleChange(i, e.target.value)}
              onKeyDown={(e) => handleKeyDown(i, e)}
              className={`
                h-12 w-11 rounded-lg border-2 text-center text-lg font-semibold
                text-text transition-all focus:outline-none focus:ring-2
                focus:ring-primary-ring focus:ring-offset-1
                sm:h-14 sm:w-12
                ${
                  isFilled
                    ? "border-accent bg-accent/5 text-primary"
                    : "border-border bg-surface"
                }
                ${disabled ? "bg-border-light cursor-not-allowed opacity-60" : ""}
                ${error ? "border-error bg-error-light" : ""}
              `}
              aria-label={`Digit ${i + 1}`}
            />
          );
        })}
      </div>
      {error && <p className="text-center text-sm text-error">{error}</p>}
    </div>
  );
}