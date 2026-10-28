import mongoose, { Schema } from "mongoose";

const notificationSchema = new Schema({
    userId:{
        type:Number,
        require:true
    }, 
    type:{
        type:String
    },
    message:{
        type:String
    },
    readAt:{
                type:String

    }
})
const notificationModel = mongoose.model("NOTIFY", notificationSchema)