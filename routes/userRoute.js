import express from 'express';
import { registerUser, userLogin, getUser } from '../controllers/userController.js';
import { auth } from '../middleware/auth.js';

const userRoute = express.Router();
// http://localhost:4001/user/register
userRoute.post('/register', registerUser);

// http://localhost:4001/user/login
userRoute.post('/login', userLogin);

//http://localhost:4001/user/me
userRoute.get('/me', auth, getUser);

export default userRoute;