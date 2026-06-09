const { Server } = require("socket.io");

function setupServer(server) {
    const io = new Server(server, {
        cors: {
            origin: "https://meetlite-frontend.vercel.app/",
        },
    });

    io.on("connection", (socket) => {
        console.log("Connected:", socket.id);

        // Join Room
        socket.on("join-room", (roomId) => {
            console.log(
                `${socket.id} joining room ${roomId}`
            );

            socket.join(roomId);

            const room =
                io.sockets.adapter.rooms.get(roomId);

            const participants =
                room?.size || 0;

            console.log(
                `Room ${roomId} participants: ${participants}`
            );

            // Send participant count to everyone
            io.to(roomId).emit(
                "room-users",
                participants
            );

            // Notify others
            socket.to(roomId).emit(
                "user-joined",
                {
                    socketId: socket.id,
                }
            );
        });

        // User Leaving
        socket.on("disconnecting", () => {
            console.log(
                `${socket.id} disconnecting`
            );

            socket.rooms.forEach((roomId) => {
                // Skip personal socket room
                if (roomId === socket.id) return;

                const room =
                    io.sockets.adapter.rooms.get(roomId);

                const participants =
                    room?.size
                        ? room.size - 1
                        : 0;

                io.to(roomId).emit(
                    "room-users",
                    participants
                );

                socket.to(roomId).emit(
                    "user-left",
                    {
                        socketId: socket.id,
                    }
                );
            });
        });

        socket.on("offer", ({ roomId, offer }) => {
            socket.to(roomId).emit("offer", offer);
        });

        socket.on("answer", ({ roomId, answer }) => {
            socket.to(roomId).emit("answer", answer);
        });

        socket.on("ice-candidate", ({ roomId, candidate }) => {
            socket.to(roomId).emit(
                "ice-candidate",
                candidate
            );
        });

        socket.on("disconnect", () => {
            console.log(
                "Disconnected:",
                socket.id
            );
        });
    });
}

module.exports = setupServer;