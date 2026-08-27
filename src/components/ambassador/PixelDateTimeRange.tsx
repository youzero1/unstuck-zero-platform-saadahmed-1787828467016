import { useMemo, useRef, useEffect } from "react";
import { Calendar } from "@/components/ui/calendar";
import { CalendarDays, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

export type DateTimeRange = {
  /** "YYYY-MM-DDTHH:mm" local, or "" */
  starts_at: string;
  /** "YYYY-MM-DDTHH:mm" local, or "" */
  ends_at: string;
};

const SLOT_MINUTES = 15;
const DEFAULT_START = "18:00";
const DEFAULT_DURATION_MIN = 120;

function pad(n: number) {
  return String(n).padStart(2, "0");
}

function toDateKey(d: Date) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function parse(value: string) {
  const [datePart = "", timePart = ""] = value.split("T");
  return { date: datePart, time: timePart.slice(0, 5) };
}

function keyToDate(key: string) {
  const [y, m, d] = key.split("-").map(Number);
  if (!y || !m || !d) return undefined;
  return new Date(y, m - 1, d);
}

function minutesOf(time: string) {
  const [h = 0, m = 0] = time.split(":").map(Number);
  return h * 60 + m;
}

function timeFromMinutes(total: number) {
  const wrapped = ((total % 1440) + 1440) % 1440;
  return `${pad(Math.floor(wrapped / 60))}:${pad(wrapped % 60)}`;
}

function label12h(time: string) {
  const [h = 0, m = 0] = time.split(":").map(Number);
  const suffix = h < 12 ? "AM" : "PM";
  const hour = h % 12 === 0 ? 12 : h % 12;
  return `${hour}:${pad(m)} ${suffix}`;
}

const ALL_SLOTS = Array.from({ length: (24 * 60) / SLOT_MINUTES }, (_, i) =>
  timeFromMinutes(i * SLOT_MINUTES),
);

function TimeColumn({
  title,
  slots,
  selected,
  onSelect,
}: {
  title: string;
  slots: string[];
  selected: string;
  onSelect: (time: string) => void;
}) {
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = listRef.current?.querySelector<HTMLElement>("[data-selected='true']");
    el?.scrollIntoView({ block: "center" });
  }, [selected, slots.length]);

  return (
    <div className="min-w-0 flex-1">
      <p className="flex items-center gap-2 font-pixel text-xs uppercase tracking-[0.14em] text-muted-foreground">
        <Clock size={12} /> {title}
      </p>
      <div
        ref={listRef}
        className="mt-2 h-48 overflow-y-auto border-2 border-border bg-background p-1"
      >
        {slots.map((slot) => {
          const active = slot === selected;
          return (
            <button
              key={slot}
              type="button"
              data-selected={active}
              onClick={() => onSelect(slot)}
              className={cn(
                "block w-full border-2 border-transparent px-2 py-1 text-left font-pixel text-xs tracking-[0.08em] transition-colors",
                active
                  ? "border-foreground bg-accent text-accent-foreground"
                  : "text-muted-foreground hover:border-accent/50 hover:text-foreground",
              )}
            >
              {label12h(slot)}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function PixelDateTimeRange({
  value,
  onChange,
}: {
  value: DateTimeRange;
  onChange: (next: DateTimeRange) => void;
}) {
  const start = parse(value.starts_at);
  const end = parse(value.ends_at);

  const dateKey = start.date;
  const startTime = start.time || DEFAULT_START;
  const endTime =
    end.time || timeFromMinutes(minutesOf(startTime) + DEFAULT_DURATION_MIN);

  const endSlots = useMemo(() => {
    const startMin = minutesOf(startTime);
    return ALL_SLOTS.filter((s) => minutesOf(s) > startMin);
  }, [startTime]);

  const emit = (nextDate: string, nextStart: string, nextEnd: string) => {
    if (!nextDate) {
      onChange({ starts_at: "", ends_at: "" });
      return;
    }
    let safeEnd = nextEnd;
    if (minutesOf(safeEnd) <= minutesOf(nextStart)) {
      safeEnd = timeFromMinutes(
        Math.min(minutesOf(nextStart) + DEFAULT_DURATION_MIN, 23 * 60 + 45),
      );
      if (minutesOf(safeEnd) <= minutesOf(nextStart)) safeEnd = "23:45";
    }
    onChange({
      starts_at: `${nextDate}T${nextStart}`,
      ends_at: `${nextDate}T${safeEnd}`,
    });
  };

  const durationLabel = () => {
    const mins = minutesOf(endTime) - minutesOf(startTime);
    if (mins <= 0) return "";
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return `${h ? `${h}h ` : ""}${m ? `${m}m` : ""}`.trim();
  };

  return (
    <div className="border-2 border-border bg-card p-4">
      <p className="flex items-center gap-2 font-pixel text-xs uppercase tracking-[0.14em]">
        <CalendarDays size={14} /> When is it happening
      </p>

      <div className="mt-4 flex flex-col gap-5 lg:flex-row">
        <div className="border-2 border-border bg-background">
          <Calendar
            mode="single"
            selected={keyToDate(dateKey)}
            onSelect={(d) => {
              if (!d) return;
              emit(toDateKey(d), startTime, endTime);
            }}
            disabled={{ before: new Date(new Date().setHours(0, 0, 0, 0)) }}
            className={cn("pointer-events-auto p-3 font-pixel")}
          />
        </div>

        <div className="flex flex-1 gap-4">
          <TimeColumn
            title="Starts"
            slots={ALL_SLOTS}
            selected={startTime}
            onSelect={(t) => emit(dateKey || toDateKey(new Date()), t, endTime)}
          />
          <TimeColumn
            title="Ends"
            slots={endSlots}
            selected={endTime}
            onSelect={(t) => emit(dateKey || toDateKey(new Date()), startTime, t)}
          />
        </div>
      </div>

      <p className="mt-4 border-t-2 border-dashed border-border pt-3 text-sm text-muted-foreground">
        {dateKey ? (
          <>
            <span className="font-pixel text-foreground">
              {keyToDate(dateKey)?.toLocaleDateString(undefined, {
                weekday: "long",
                month: "long",
                day: "numeric",
              })}
            </span>{" "}
            from {label12h(startTime)} to {label12h(endTime)}
            {durationLabel() ? ` · ${durationLabel()} long` : ""}
          </>
        ) : (
          "Pick a day on the calendar, then set the start and end time."
        )}
      </p>
    </div>
  );
}
