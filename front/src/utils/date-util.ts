import { DateTime } from "luxon";

export const DateUtil = {
  toRelative(dateStr: string): string {
    const date = DateTime.fromISO(dateStr, { zone: "JST" }).setLocale("ja");
    return date.toRelative() as string;
  },
  toTimestamp(): string {
    const now = DateTime.local();
    return now.toFormat("yyyyMMddHHmmss");
  },
  toFormat(dateStr: string): string {
    return DateTime.fromISO(dateStr).setLocale("ja").toFormat("yyyy年MM月dd日");
  },
  toDateTime(dateStr: string): string {
    const date = DateTime.fromISO(dateStr).setLocale("ja");
    return date.toFormat("yyyy/MM/dd HH:mm");
  },
  isAfterTime(dateStr: string, minutes: number): boolean {
    return Math.abs(DateTime.fromISO(dateStr).diffNow("minutes").minutes) >= minutes;
  },
};
