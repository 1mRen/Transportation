"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Reservation } from "@/lib/types";
import Calendar from "./Calendar";
import KPICards from "./KPICards";
import DepartingToday from "./DepartingToday";
import FleetHealth from "./FleetHealth";
import LowStockAlert from "./LowStockAlert";
import QuickActions from "./QuickActions";
import { Modal } from "@/components/ui/modal";
import { ReservationForm } from "@/components/forms/reservation-form";
import { createReservation } from "@/app/actions/reservations";

interface DashboardClientProps {
  reservations: Reservation[];
  stats: any;
  todaysDepartures: Reservation[];
  availableVehicles: Array<{ id: string; plate_number: string; capacity: number }>;
  availableDrivers: Array<{ id: string; name: string; license_no: string }>;
}

export default function DashboardClient({
  reservations,
  stats,
  todaysDepartures,
  availableVehicles,
  availableDrivers,
}: DashboardClientProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();

  const handleSubmit = async (formData: FormData) => {
    setIsSubmitting(true);
    try {
      const result = await createReservation(formData);
      if (result.success) {
        setIsModalOpen(false);
        router.refresh();
      } else {
        alert(result.error || "Failed to create reservation");
      }
    } catch (error) {
      alert("An error occurred");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <div className="text-sm text-gray-500">
          Real-time Overview
        </div>
      </div>

      {/* KPI Cards - Top Row */}
      <KPICards
        vehicleStats={{
          available: stats.vehicleStats.available,
          total: stats.vehicleStats.total,
        }}
        driverStats={{
          available: stats.driverStats.available,
          total: stats.driverStats.total,
        }}
        activeTripsCount={stats.activeTripsCount}
        lowStockCount={stats.lowStockCount}
      />

      {/* Main Content: Calendar + Side Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendar - Takes 2 columns on large screens */}
        <div className="lg:col-span-2">
          <Calendar
            reservations={reservations}
            onNewReservation={() => setIsModalOpen(true)}
          />
        </div>

        {/* Side Panel - Takes 1 column */}
        <div className="space-y-6">
          {/* Departing Today */}
          <DepartingToday departures={todaysDepartures} />

          {/* Fleet Health */}
          <FleetHealth vehicleStats={stats.vehicleStats} />

          {/* Low Stock Alert */}
          <LowStockAlert lowStockItems={stats.lowStockItems} />
        </div>
      </div>

      {/* Floating Action Buttons */}
      <QuickActions onNewReservation={() => setIsModalOpen(true)} />

      {/* New Reservation Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => !isSubmitting && setIsModalOpen(false)}
        title="New Reservation"
        size="xl"
      >
        <ReservationForm
          onSubmit={handleSubmit}
          availableVehicles={availableVehicles}
          availableDrivers={availableDrivers}
        />
      </Modal>
    </div>
  );
}

