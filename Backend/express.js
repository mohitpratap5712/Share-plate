import express from 'express'
import mongoose from 'mongoose'
import cors from 'cors'
import userController from './Controller/userController.js'
import dontionController from './Controller/donationController.js'
import { allowRoles, authenticate } from './Middleware/authMiddleware.js'
import dotenv from 'dotenv';
dotenv.config();
const app = express()

const PORT = process.env.PORT 
const mongoUrl = process.env.MONGODB

app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:5173' }))
app.use(express.json({ limit: '1mb' }))

mongoose.connect(mongoUrl)
  .then(() => console.log("MONGO_DB CONNECTION SUCCESSFULL"))
  .catch((error) => console.error("MONGO_DB CONNECTION UNSUCCESSFULL", error))

app.get('/', (req, res) => {
	res.send('Express server is running')
})

app.post('/register', userController.register)
app.post('/login', userController.login)
app.get('/users', authenticate, allowRoles('Admin'), userController.listUsers)
app.patch('/users/:id/status', authenticate, allowRoles('Admin'), userController.updateUserStatus)

app.get('/donations', authenticate, dontionController.list)
app.get('/donations/:id', authenticate, dontionController.getOne)
app.post('/donations', authenticate, allowRoles('donor', 'NGO', 'user', 'event_organization', 'Admin'), dontionController.create)
app.put('/donations/:id', authenticate, allowRoles('donor', 'NGO', 'user', 'event_organization', 'Admin'), dontionController.update)
app.delete('/donations/:id', authenticate, allowRoles('donor', 'NGO', 'user', 'event_organization', 'Admin'), dontionController.remove)
app.get('/claims', authenticate, dontionController.listClaims)
app.patch('/claims/:id/status', authenticate, allowRoles('donor', 'NGO', 'user', 'event_organization', 'Admin'), dontionController.updateClaimStatus)
app.post('/claim', authenticate, allowRoles('user', 'NGO', 'event_organization'), dontionController.claimDonation)

app.listen(PORT, () => {
	console.log(`Server running on port ${PORT}`)
})