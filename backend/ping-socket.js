const { io } = require("socket.io-client");

const socket = io("http://52.66.103.126:5001");

socket.on("connect", () => {
    console.log("Test Script connected to Socket.IO server");

    setTimeout(() => {
        console.log("Emitting ping lead...");
        socket.emit("test_ping", { message: "ping" });
    }, 1000);
});

socket.on("new_lead", (data) => {
    console.log("RECEIVED LEAD EVENT:", Object.keys(data));
    process.exit(0);
});
