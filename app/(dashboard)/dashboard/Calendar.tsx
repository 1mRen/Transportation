"use client";

import { Reservation } from "@/lib/types";
import { useState } from "react";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths, startOfWeek, endOfWeek, isToday } from "date-fns";
import Link from "next/link";

interface CalendarProps {
  reservations: Reservation[];
}

export default function Calendar({ reservations }: CalendarProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const calendarStart = startOfWeek(monthStart);
  const calendarEnd = endOfWeek(monthEnd);

  const days = eachDayOfInterval({ start: calendarStart, end: calendarEnd });

  const getReservationsForDay = (day: Date) => {
    return reservations.filter((reservation) => {
      const reservationDate = new Date(reservation.start_time);
      return isSameDay(reservationDate, day);
    });
  };

  const previousMonth = () => {
    setCurrentMonth(subMonths(currentMonth, 1));
  };

  const nextMonth = () => {
    setCurrentMonth(addMonths(currentMonth, 1));
  };

  const goToToday = () => {
    setCurrentMonth(new Date());
  };

  return (
    <div className="bg-white shadow rounded-lg overflow-hidden">
      {/* Calendar Header */}
      <div className="flex items-center justify-between bg-gray-50 px-6 py-4 border-b">
        <h2 className="text-lg font-semibold text-gray-900">
          {format(currentMonth, "MMMM yyyy")}
        </h2>
        <div className="flex gap-2">
          <button
            onClick={goToToday}
            className="px-3 py-1 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
          >
            Today
          </button>
          <button
            onClick={previousMonth}
            className="px-3 py-1 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
          >
            ←
          </button>
          <button
            onClick={nextMonth}
            className="px-3 py-1 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
          >
            →
          </button>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="p-6">
        {/* Weekday Headers */}
        <div className="grid grid-cols-7 gap-px mb-2">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
            <div
              key={day}
              className="text-center text-xs font-semibold text-gray-500 py-2"
            >
              {day}
            </div>
          ))}
        </div>

        {/* Calendar Days */}
        <div className="grid grid-cols-7 gap-px bg-gray-200">
          {days.map((day) => {
            const dayReservations = getReservationsForDay(day);
            const isCurrentMonth = isSameMonth(day, currentMonth);
            const isTodayDate = isToday(day);

            return (
              <div
                key={day.toString()}
                className={`min-h-[120px] bg-white p-2 ${
                  !isCurrentMonth ? "bg-gray-50" : ""
                }`}
              >
                <div
                  className={`text-sm font-medium mb-1 ${
                    !isCurrentMonth
                      ? "text-gray-400"
                      : isTodayDate
                      ? "text-blue-600 font-bold"
                      : "text-gray-900"
                  }`}
                >
                  {format(day, "d")}
                </div>

                <div className="space-y-1">
                  {dayReservations.slice(0, 3).map((reservation) => (
                    <Link
                      key={reservation.id}
                      href={`/dashboard/reservations/${reservation.id}`}
                      className="block"
                    >
                      <div
                        className="text-xs p-1 rounded bg-blue-100 hover:bg-blue-200 border-l-2 border-blue-500 cursor-pointer"
                        title={`${reservation.department_name} - ${reservation.destination}`}
                      >
                        <div className="font-medium text-blue-900 truncate">
                          {format(new Date(reservation.start_time), "h:mm a")}
                        </div>
                        <div className="text-blue-700 truncate">
                          {reservation.department_name}
                        </div>
                        {reservation.vehicle && (
                          <div className="text-blue-600 truncate text-[10px]">
                            {reservation.vehicle.plate_number}
                          </div>
                        )}
                      </div>
                    </Link>
                  ))}
                  {dayReservations.length > 3 && (
                    <div className="text-xs text-gray-500 pl-1">
                      +{dayReservations.length - 3} more
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Legend */}
      <div className="bg-gray-50 px-6 py-3 border-t">
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-blue-100 border-l-2 border-blue-500 rounded"></div>
              <span className="text-gray-600">Reservation</span>
            </div>
          </div>
          <Link
            href="/dashboard/reservations/new"
            className="text-blue-600 hover:text-blue-800 font-medium"
          >
            + New Reservation
          </Link>
        </div>
      </div>
    </div>
  );
}

