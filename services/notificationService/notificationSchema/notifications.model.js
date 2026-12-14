const mongoose =  require("mongoose");

const TYPE = ["BookingAvailable"]

const notificationSchema = new mongoose.Schema(
    {
        type: { type: String, enum: TYPE, required: true },
        content: { type: String, required: true },
        recipient: { type: String, required: true },
        viewed: { type: Boolean, default: false },
        priority: { type: Number, default: 10 }
    }
);

const Notification = mongoose.model("Notification", notificationSchema);

module.exports = Notification;