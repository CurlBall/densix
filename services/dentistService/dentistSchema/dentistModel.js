const mongoose =  require("mongoose");

const dentistSchema = new mongoose.Schema(
    {
        fName: {type: String, required: true},
        lName: {type: String, required: true},
        email: {type: String, required: true},
        clinic: {type: String, required: false},
        street: {type: String, required: true },
        houseNumber: {type: String, required: false },
        postcode: {type: String, required: true },
        city: {type: String, required: true },
        location: {        
            coordinates: {
              type: [Number],
              required: true
            }
          },
        password: {type: String, required: true} 
    }
);

const Dentist = mongoose.model("Dentist", dentistSchema);

module.exports = Dentist;