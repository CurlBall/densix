const Booking = require('../bookingSchema/bookingModel.js')
const { topicRouter: router } = require('@guscarljer/densix-dependencies');
const { mqttHandler } = require("@guscarljer/densix-dependencies")
const mongoose = require('mongoose');
const sgMail = require('@sendgrid/mail');
//SendGrid API key
sgMail.setApiKey(process.env.SENDGRIDAPIKEY);

router.addRoute('post/v1/booking/new', async(param, body) => {
    try{
        const newDentistId = body.dentistId;
        let newStartTime = body.startTime; 
        const numOfSlots = body.numOfSlots;
        let newEndTime = newStartTime + numOfSlots * 30 * 60 * 1000

        // Check for overlap, enough to find one instance 
        const overlap = await Booking.findOne({
            dentistId: newDentistId,
            startTime: { $gte: new Date(newStartTime), $lt: new Date(newEndTime) },
            endTime: { $lte: new Date(newEndTime), $gt: new Date(newStartTime) }
        })

        if(overlap == null){
            console.log("No overlap")
        } else {
            console.log("Overlapping slots")
            return { 
                status: 403,
                message: 'Time range overlaps with existing slot(s)',
            }
        }

        // Divide total time into numOfSlots x 30 minute slots
        const newBookings = []
        for(let i = 0; i < numOfSlots; i++){
            newEndTime = newStartTime + 30 * 60 * 1000 // Sets endTime to 30 minutes after startTime
            const newBooking = await Booking.create({
                dentistId: newDentistId,
                startTime: newStartTime,
                endTime: newEndTime,
                isBooked: false
            })
            newStartTime = newEndTime // Sets startTime to endTime for next iteration
            console.log('newBooking', newBooking)
            newBookings.push(newBooking)
        }

        // Send data to notifications
        // Not awaiting completion, since this function doesn't depend on it 
        mqttHandler.post(`v1/notification/notifyPrefs`, {
            startTime: new Date(newStartTime),
            endTime: new Date(newEndTime),
            dentistID: newDentistId
        }).then(response => {
            console.log("Notify prefs statuscode: " + response.status)
        }).catch((err) => {
            console.error(err)
        })
        
        return { 
            status: 201,
            message: 'New available slot(s) added',
            body: newBookings
        }
    }catch(error){
        console.error(error)
        return {
            status: 500,
            message: 'Booking creation failed'
        }
    }
})

router.addRoute('get/v1/booking/allBookings', async(param, body) => {
    try{
        const bookings = await Booking.find().sort({startTime:'asc'});
        
        return {
            status: 200,
            body: bookings
        }
    }catch(error){
        console.error(error)
        return {
            status: 500,
            message: 'Retrieve bookings failed'
        }
    }
})

router.addRoute('get/v1/booking/oneBooking', async(param, body) => {
    try{
        const ID = param;
        const booking = await Booking.findOne({
            "_id":ID
        });
        
        return {
            status: 200,
            body: booking
        }
    }catch(error){
        console.error(error)
        return {
            status: 500,
            message: 'Retrieve bookings failed'
        }
    }
})

router.addRoute('remove/v1/booking/allBookings', async (param, body) => {
    try{
        const result = await Booking.deleteMany({})
        return {
            status: 200,
            message: `${result.deletedCount} bookings deleted`
        }
    }catch(error){
        console.error(error)
        return {
            status: 500,
            message: 'Deletion failed'
        }
    }
})

router.addRoute('remove/v1/booking/removebooking', async (param, body) => {
    try{
        const result = await Booking.deleteOne({
            _id:param
        })
        console.log(result)
        return {
            status: 200,
            message: 'booking deleted successfully!'
        }
    }catch(error){
        console.error(error)
        return {
            status: 500,
            message: 'Deletion failed'
        }
    }
})

router.addRoute('patch/v1/booking/edit', async (param, body) =>{
    //start the session
    const session = await mongoose.startSession();
    try{
        //Start the transaction
        await session.startTransaction();
        console.log('Starting the transaction...');
        
        //Get bookingID from body
        const bookingID = body._id;

        //Convert the versionKey from body to int32
        var versioningKey = parseInt(body.__v)
        console.log(`body versionkey is: ${versioningKey}`);

        //Get the versionKey of the body sent and compare
        const findBooking = await Booking.findOne({
            "_id": bookingID
        })
        console.log(findBooking);
        const databaseVersion = findBooking.__v;

        if(databaseVersion !== versioningKey){
            await session.abortTransaction();
            await session.endSession();
            return{
                message:'Another patient is trying to book this slot',
                status:409,
            }
        }

        if(findBooking.isBooked === true){
            return{
                status: 409,
                message:"This slot is already booked by another patient"
            }
        }
            
        //if databaseVersion == versioningKey then book the slot
        const patchBooking = await Booking.findOneAndUpdate(
            {_id:bookingID} , body,   
            { new: true, runValidators: true },
        ).session(session);
        console.log(`booking found: ${patchBooking}`)
        console.log(patchBooking.__v);

        //if no booking found the session will be terminated
        if(!patchBooking) {
            await session.abortTransaction();
            await session.endSession();
            console.log('booking not found session ended')
            return {
                status: 404,
                message: 'Booking not found'
                }
            }

        //Increment the versionKey of the booking
        patchBooking.$inc("__v")

        //The booking will be saved and the session will be commited and ended
        await patchBooking.save();
        console.log("session saved")
        await session.commitTransaction();
        console.log("session commited")
        await session.endSession()
        console.log("session ended")
        console.log(`Booking with new versioning:${patchBooking.__v}`);
        
        const findPatient = await Booking.findById(bookingID);
        console.log('the findPatient issssss:');
        console.log(findPatient);
        //Find patient's email address
        const patient = await mqttHandler.get(`v1/patient/getpatient/${findPatient.patientId}`)
        const patientEmailAddress = patient.body.email;

        //Find the date and booking time
        const parsedDate = findPatient.startTime.toISOString().slice(0,10);
        const parsedStartTime = findPatient.startTime.toISOString().slice(11,16);
        const confirmationMessage = `Dear ${patient.body.fName} ${patient.body.lName}!\nThe booking with reference number ${findBooking._id} on ${parsedDate} at ${parsedStartTime} has been booked successfully!`

        //Send confirmation email
        await sendEmail(patientEmailAddress,confirmationMessage);

        //return the new object and status code OK
        return {
            status: 200,
            body: patchBooking.toJSON(),
        }
    }
    catch(error) {
        //In case of error, the transaction will be aborted and session will be ended
        console.error(error)
        await session.abortTransaction();
        await session.endSession();

        //return the error message and status code
        return {
            status: 500,
            message: error.message
        }
    }
})

router.addRoute('get/v1/booking/bookedtimeslots' ,async (param,body) => {
    try{
        const dentist = param;
        const bookedSlots = await Booking.find({
            isBooked:true,
            dentistId: dentist,
        }).sort({startTime: 'asc'})
        console.log(bookedSlots)

        return {
            status:200,
            body:bookedSlots
        }
    }
    catch(error){
        console.error(error)
        return{
            status: 500,
            message:'Retrieve booked slots failed'
        }
    }
})

router.addRoute('get/v1/booking/availableslots' ,async (param,body) => {
    try{
        const dentist = param;
        const now = new Date();
        const bookedSlots = await Booking.find({
            isBooked:false,
            dentistId: dentist,
            startTime: {$gt: now},
        }).sort({startTime:'asc'})
        console.log(bookedSlots)

        return {
            status:200,
            body:bookedSlots
        }
    }
    catch(error){
        console.error(error)
        return{
            status: 500,
            message:'Retrieve booked slots failed'
        }
    }
})
//In case the query/filtering in front-end doesn't work,
// an endpoint will be added
router.addRoute('get/v1/booking/bookinghistory',async (param,body) => {
    try{
        const now = new Date();
        const dentistID = param;
        const histories = await Booking.find({ 
            endTime: { $lt: now },
            dentistId: dentistID
        }).sort({startTime:'desc'}).exec();
            console.log(histories);

        return {
            status:200,
            body:histories
         }
     }
     catch(error){
         console.error(error)
         return{
             status: 500,
             message:'Retrieve booked slots failed'
         }
     }
 })

router.addRoute('get/v1/booking/rangebooking',async (param,body) => {
    console.log(`param:${param}`);
    console.log(`body:${body}`);
     try{
        const query = body;
         const rangeOfDatesBookings = await Booking.find({
             dentistId: param,
             startTime: { $gt:query.startTime },
             endTime: { $lt:query.endTime}
        }).sort({startTime:'asc'}).exec();
        console.log(rangeOfDatesBookings);
        return{
             status:200,
             body: rangeOfDatesBookings
        }
      }
      catch(error){
          console.error(error)
          return{
              status: 500,
              message:'Retrieve bookings in range of dates failed'
          }
      }
  });
module.exports = {topicRouter: router};

router.addRoute('get/v1/booking/patienthistory', async(param, body) => {
    try{
        const patientId = param;
        const currentDate = new Date();
        const bookings = await Booking.find({
            startTime: {$lt:currentDate},
            patientId: patientId
        }).sort({startTime:'desc'});
        
        return {
            status: 200,
            body: bookings
        }
    }catch(error){
        console.error(error)
        return {
            status: 500,
            message: 'Retrieve previous bookings failed'
        }
    }
})

router.addRoute('get/v1/booking/patientbookings', async(param, body) => {
    try{
        const patientId = param;
        const currentDate = new Date();
        const bookings = await Booking.find({
            startTime: {$gt:currentDate},
            patientId: patientId,
            isBooked: true,
        }).sort({startTime:'asc'});
        
        return {
            status: 200,
            body: bookings
        }
    }catch(error){
        console.error(error)
        return {
            status: 500,
            message: 'Retrieve upcoming bookings failed'
        }
    }
})

router.addRoute('patch/v1/booking/cancelbooking', async(param, body) => {
    try{
        const bookingID = body._id;
        const booking = await Booking.findById(bookingID);

        //Get the patient object to get email address before making patientID as null
        const user = await mqttHandler.get(`v1/patient/getpatient/${booking.patientId}`);

        //Get the dentist object to get email address
        const dentist = await mqttHandler.get(`v1/dentist/getone/${booking.dentistId}`);
        const dentistEmail = dentist.body.email;

        //Find the booking and reset it
        const bookings = await Booking.findOneAndUpdate(
            {"_id": bookingID},
            {$set:
                {"isBooked": false,
                "patientId": null
            }}
        );

        //Send cancellation message to the concerned people
        //Parse the info about the date and time of the
        const parsedDate = booking.startTime.toISOString().slice(0,10);
        const parsedStartTime = booking.startTime.toISOString().slice(11,16);
        const emailAddress = user.body.email;
        const cancellationMessagePatient = `Dear ${user.body.fName} ${user.body.lName}!\nYour booking with reference number ${bookingID} on ${parsedDate} at ${parsedStartTime} at Dr. ${dentist.body.fName} ${dentist.body.lName} has been cancelled!`;
        const cancellationMessageDentist = `Dear ${dentist.body.fName} ${dentist.body.lName}!\nPatient booking with reference number ${bookingID} on ${parsedDate} at ${parsedStartTime} has been now cancelled!`;
        //Send email to the patient
        await sendEmail(emailAddress,cancellationMessagePatient);
        //Send email to the Dentist
        await sendEmail(dentistEmail,cancellationMessageDentist);
        
        // Notify those who care
        mqttHandler.post(`v1/notification/notifyPrefs`, {
            startTime: new Date(bookings.startTime),
            endTime: new Date(bookings.endTime),
            dentistID: bookings.dentistId
        }).then(response => {
            console.log("Notify prefs statuscode: " + response.status)
        }).catch((err) => {
            console.error(err)
        })

        return {
            status: 200,
            body:bookings
        }
    }
    catch(error){
        console.error(error)
        return {
            status: 500,
            message: 'Cancel booking not successful'
        }
    }
})

function sendEmail(emailAddress,emailMessage){

    //Create email information
    const message = {
        to: emailAddress,
        from: 'densixinfo@gmail.com',
        subject: 'Densix Booking',
        text: emailMessage,
      };
      
      //Send the email to the concerned person
      sgMail.send(message)
        .then(() => {
          console.log('Email sent successfully!');
        })
        .catch((error) => {
          console.error('Email was not sent:', error.response);
      });
}