const express = require('express');
const http = require('http');
const cors = require('cors');
const setupSocket = require('./socket'); 

const app = express();

app.use(cors());

const server = http.createServer(app);

setupSocket(server);

app.get("/", (req, res) => {
    res.send("MeetLite server is running");
})


server.listen(5000, () => {
    console.log("Server is running on port 5000");
})