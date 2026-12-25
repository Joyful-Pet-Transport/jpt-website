"use client";

import { FC, useState, useRef, useEffect } from "react";
import dayjs from "dayjs";
import BodyText from "@/components/elements/text/BodyText";
import { cn } from "@/lib/utils";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronsLeftIcon,
  ChevronsRightIcon,
} from "lucide-react";

type CalendarPickerProps = {
  value: string;
  onChange: (date: string) => void;
  onClose: () => void;
  min?: string;
  max?: string;
  disabled?: boolean;
  enableYearSelect?: boolean;
  yearNav?: boolean;
};

const CalendarPicker: FC<CalendarPickerProps> = ({
  value,
  onChange,
  onClose,
  min,
  max,
  disabled,
  enableYearSelect = false,
  yearNav = false,
}) => {
  const [currentMonth, setCurrentMonth] = useState(() => {
    if (value) {
      return dayjs(value).startOf("month").toDate();
    }
    return dayjs().startOf("month").toDate();
  });

  const calendarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        calendarRef.current &&
        !calendarRef.current.contains(event.target as Node)
      ) {
        onClose();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [onClose]);

  const getDaysInMonth = (date: Date) => {
    return dayjs(date).daysInMonth();
  };

  const getFirstDayOfMonth = (date: Date) => {
    return dayjs(date).startOf("month").day();
  };

  const formatDate = (date: Date): string => {
    return dayjs(date).format("YYYY-MM-DD");
  };

  const isDateDisabled = (date: Date): boolean => {
    const dateStr = formatDate(date);
    if (min && dateStr < min) return true;
    if (max && dateStr > max) return true;
    return false;
  };

  const isDateSelected = (date: Date): boolean => {
    return value === formatDate(date);
  };

  const handleDateClick = (day: number) => {
    const date = dayjs(currentMonth).date(day).toDate();
    if (!isDateDisabled(date)) {
      onChange(formatDate(date));
      onClose();
    }
  };

  const handlePrevMonth = () => {
    setCurrentMonth(
      dayjs(currentMonth).subtract(1, "month").startOf("month").toDate(),
    );
  };

  const handleNextMonth = () => {
    setCurrentMonth(
      dayjs(currentMonth).add(1, "month").startOf("month").toDate(),
    );
  };

  const handlePrevYear = () => {
    setCurrentMonth(
      dayjs(currentMonth).subtract(1, "year").startOf("month").toDate(),
    );
  };

  const handleNextYear = () => {
    setCurrentMonth(
      dayjs(currentMonth).add(1, "year").startOf("month").toDate(),
    );
  };

  // Stop the arrows at the min/max dates, so nobody navigates to blocked months
  const toDay = (d: dayjs.Dayjs) => d.format("YYYY-MM-DD");
  const nextMonthBlocked =
    !!max && toDay(dayjs(currentMonth).add(1, "month").startOf("month")) > max;
  const nextYearBlocked =
    !!max && toDay(dayjs(currentMonth).add(1, "year").startOf("month")) > max;
  const prevMonthBlocked =
    !!min &&
    toDay(dayjs(currentMonth).subtract(1, "month").endOf("month")) < min;
  const prevYearBlocked =
    !!min &&
    toDay(dayjs(currentMonth).subtract(1, "year").endOf("month")) < min;

  const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  const daysInMonth = getDaysInMonth(currentMonth);
  const firstDay = getFirstDayOfMonth(currentMonth);
  const days: (number | null)[] = Array(firstDay).fill(null);
  for (let i = 1; i <= daysInMonth; i++) {
    days.push(i);
  }

  const todayStr = dayjs().format("YYYY-MM-DD");
  const currentMonthName = dayjs(currentMonth).format("MMMM");
  const currentYear = dayjs(currentMonth).format("YYYY");

  const handleYearChange = (yearStr: string) => {
    const year = parseInt(yearStr, 10);
    if (Number.isNaN(year)) return;
    setCurrentMonth(dayjs(currentMonth).year(year).startOf("month").toDate());
  };

  const yearOptions: number[] = (() => {
    const thisYear = dayjs().year();
    const startYear = max ? Math.min(thisYear, dayjs(max).year()) : thisYear;
    const endYear = thisYear - 120;
    const years: number[] = [];
    for (let y = startYear; y >= endYear; y--) {
      years.push(y);
    }
    return years;
  })();

  const navButtonClass =
    "p-1 hover:bg-gray-100 rounded-md transition-colors disabled:opacity-30 disabled:cursor-not-allowed";

  const monthLabel = <BodyText weight="semibold">{currentMonthName}</BodyText>;

  const yearLabel = enableYearSelect ? (
    <select
      value={currentYear}
      onChange={(e) => handleYearChange(e.target.value)}
      disabled={disabled}
      className="border border-gray-300 rounded-md px-2 py-1 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-300"
    >
      {yearOptions.map((year) => (
        <option key={year} value={year}>
          {year}
        </option>
      ))}
    </select>
  ) : (
    <BodyText weight="semibold">{currentYear}</BodyText>
  );

  return (
    <div
      ref={calendarRef}
      className={cn(
        "absolute z-50 mt-1 bg-white rounded-lg shadow-lg border border-gray-200 p-4",
        yearNav ? "w-90" : "w-[320px]",
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-1">
          {yearNav && (
            <button
              type="button"
              onClick={handlePrevYear}
              disabled={disabled || prevYearBlocked}
              aria-label="Previous year"
              className={navButtonClass}
            >
              <ChevronsLeftIcon className="size-5" />
            </button>
          )}
          <button
            type="button"
            onClick={handlePrevMonth}
            disabled={disabled || prevMonthBlocked}
            aria-label="Previous month"
            className={navButtonClass}
          >
            <ChevronLeftIcon className="size-5" />
          </button>
        </div>

        <div className="flex items-center gap-2">
          {yearNav ? (
            <>
              {yearLabel}
              {monthLabel}
            </>
          ) : (
            <>
              {monthLabel}
              {yearLabel}
            </>
          )}
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handleNextMonth}
            disabled={disabled || nextMonthBlocked}
            aria-label="Next month"
            className={navButtonClass}
          >
            <ChevronRightIcon className="size-5" />
          </button>
          {yearNav && (
            <button
              type="button"
              onClick={handleNextYear}
              disabled={disabled || nextYearBlocked}
              aria-label="Next year"
              className={navButtonClass}
            >
              <ChevronsRightIcon className="size-5" />
            </button>
          )}
        </div>
      </div>

      {/* Week Days Header */}
      <div className="grid grid-cols-7 gap-1 mb-2">
        {weekDays.map((day) => (
          <div key={day} className="text-center py-2">
            <BodyText size="small" textColor="text-gray-600">
              {day}
            </BodyText>
          </div>
        ))}
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-1">
        {days.map((day, index) => {
          if (day === null) {
            return <div key={`empty-${index}`} className="aspect-square" />;
          }

          const date = dayjs(currentMonth).date(day).toDate();
          const dateStr = formatDate(date);
          const isSelected = isDateSelected(date);
          const isDisabled = isDateDisabled(date);
          const isToday = dateStr === todayStr;

          return (
            <button
              key={day}
              type="button"
              onClick={() => handleDateClick(day)}
              disabled={isDisabled || disabled}
              className={cn(
                "aspect-square rounded-md transition-colors flex items-center justify-center",
                "hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-blue-300",
                isSelected &&
                  "bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-400",
                !isSelected && !isDisabled && "hover:bg-gray-100 text-gray-900",
                isDisabled && "opacity-40 cursor-not-allowed text-gray-400",
                isToday &&
                  !isSelected &&
                  "border-2 border-blue-300 font-semibold",
              )}
            >
              <BodyText size="small">{day}</BodyText>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default CalendarPicker;
