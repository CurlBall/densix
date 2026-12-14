const mongoose =  require("mongoose");

const bookingSchema = new mongoose.Schema(
    {
        patientId: { type: String, required: false },
        dentistId: { type: String, required: true },
        startTime: { type: Date, required: true },
        endTime: { type: Date, required: true },
        isBooked: {type: Boolean, default: false}
    }
);

const Booking = mongoose.model("Booking", bookingSchema);

module.exports = Booking;