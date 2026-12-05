-- DropForeignKey
ALTER TABLE "BookingUser" DROP CONSTRAINT "BookingUser_bookingId_fkey";

-- AddForeignKey
ALTER TABLE "BookingUser" ADD CONSTRAINT "BookingUser_bookingId_fkey" FOREIGN KEY ("bookingId") REFERENCES "Booking"("id") ON DELETE CASCADE ON UPDATE CASCADE;
