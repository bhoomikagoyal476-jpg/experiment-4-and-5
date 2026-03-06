const express = require("express");
const redis = require("redis");

const app = express();
app.use(express.json());

const client = redis.createClient();

client.connect();

let seats = {
    A1: "available",
    A2: "available",
    A3: "available"
};

app.get("/seats", (req, res) => {
    res.json(seats);
});

app.post("/book/:seat", async (req, res) => {

    const seat = req.params.seat;

    const lock = await client.get(`lock:${seat}`);

    if (lock) {
        return res.send("Seat locked by another user");
    }

    await client.set(`lock:${seat}`, "locked", { EX: 10 });

    if (seats[seat] === "available") {
        seats[seat] = "booked";
        await client.del(`lock:${seat}`);
        res.send(`Seat ${seat} booked`);
    } else {
        await client.del(`lock:${seat}`);
        res.send("Seat already booked");
    }
});

app.listen(3000, () => {
    console.log("Server running on port 3000");
});