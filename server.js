import express from 'express'
import 'dotenv/config'
import rootRoute from './routes/rootRoute.js';
import connectDB from './config/connectDB.js';

const server = express();
const port = process.env.PORT;

// middleware

server.use(express.json());

server.use('/', rootRoute);

const startServer = async () => {
    try {
        await connectDB();
        server.listen(port, () => {
            console.log(`Server started successfully on http://localhost:${port}`)
        })
    } catch (err) {
        console.log(`Server failed to start with ${err}`)
    }
}

startServer()