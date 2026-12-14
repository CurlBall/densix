const mongoose =  require("mongoose");

const patientSchema =  new mongoose.Schema(
    {
        fName: {type: String, required: true},
        lName: {type: String, required: true},
        ssn: {type: String, required: true},
        address: {type: String, required: true},
        zipCode: {type: String, required: true},
        city: {type: String, required: true},
        phone: {type: String, required: true},
        email: {type: String, required: true},
        password: {type: String, required: true},
        preferences: {
            startTime: {type: Date},
            endTime: {type: Date}
        }
    }
);

const Patient = mongoose.model("Patient", patientSchema);

module.exports = Patient;