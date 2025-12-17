import { getReservation } from "@/app/actions/reservations";
import { format } from "date-fns";
import { notFound } from "next/navigation";

export default async function PrintTripTicketPage({
  params,
}: {
  params: { id: string };
}) {
  const reservation = await getReservation(params.id);

  if (!reservation) {
    notFound();
  }

  return (
    <div className="p-10 font-mono text-black">
      <div className="border-2 border-black p-5 max-w-lg mx-auto">
        <h1 className="text-xl font-bold mb-4 uppercase text-center">
          Trip Ticket
        </h1>

        <div className="space-y-4">
          <div className="flex justify-between border-b border-black pb-2">
            <span className="font-bold">Driver:</span>
            <span>{reservation.driver?.name || "N/A"}</span>
          </div>

          <div className="flex justify-between border-b border-black pb-2">
            <span className="font-bold">Date:</span>
            <span>
              {format(new Date(reservation.start_time), "MMMM dd, yyyy")}
            </span>
          </div>

          <div className="flex justify-between border-b border-black pb-2">
            <span className="font-bold">Department:</span>
            <span>{reservation.department_name}</span>
          </div>

          <div className="py-2 border-b border-black">
            <div className="font-bold mb-1">Purpose:</div>
            <div>{reservation.purpose}</div>
          </div>

          <div className="py-2 border-b border-black">
            <div className="font-bold mb-1">Route:</div>
            <div>
              [{reservation.departure_area}] <span className="mx-2">to</span> [
              {reservation.destination}]
            </div>
          </div>

          <div className="flex justify-between pt-2">
            <div>
              <span className="font-bold">Departure:</span>{" "}
              {format(new Date(reservation.start_time), "h:mm a")}
            </div>
            <div>
              <span className="font-bold">Return:</span>{" "}
              {format(new Date(reservation.end_time), "h:mm a")}
            </div>
          </div>

          {reservation.vehicle && (
            <div className="flex justify-between border-t border-black pt-2 mt-2">
              <span className="font-bold">Vehicle:</span>
              <span>{reservation.vehicle.plate_number}</span>
            </div>
          )}
        </div>
      </div>

      <button
        onClick={() => window.print()}
        className="mt-10 bg-blue-500 text-white px-4 py-2 rounded print:hidden block mx-auto"
      >
        Print / Save as PDF
      </button>
    </div>
  );
}



