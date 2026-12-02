
import { AlertCircle } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";

type FormFieldProps = ComponentProps<"input"> & {
    id: string;
    label: string;
    error?: string;
    suffix?: ReactNode;
};

export function FormField({
    id,
    label,
    error,
    suffix,
    className,
    ...inputProps
}: FormFieldProps) {
    return (
        <div className="flex flex-col gap-1.5">
            <label
                htmlFor={id}
                className="text-sm font-medium text-slate-700"
            >
                {label}
            </label>

            <div className="relative">
                <input
                    {...inputProps}
                    id={id}
                    aria-invalid={!!error}
                    aria-describedby={error ? `${id}-error` : undefined}
                    className={`w-full rounded-xl border bg-white py-3 pl-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:ring-4 ${
                        suffix ? "pr-12" : "pr-4"
                    } ${
                        error
                            ? "border-red-300 focus:border-red-400 focus:ring-red-100"
                            : "border-slate-200 focus:border-blue-500 focus:ring-blue-50"
                    } ${className ?? ""}`}
                />

                {suffix && (
                    <span
                        aria-hidden="true"
                        className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm text-slate-400"
                    >
                        {suffix}
                    </span>
                )}
            </div>

            {error && (
                <p
                    id={`${id}-error`}
                    role="alert"
                    className="flex items-center gap-1 text-xs text-red-600"
                >
                    <AlertCircle size={13} />
                    {error}
                </p>
            )}
        </div>
    );
}
