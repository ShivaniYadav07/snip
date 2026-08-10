require("dotenv").config();

const mongoose = require('mongoose');
const app = require('./app');

const MONGOURI = process.env.MONGO_URI;
const PORT = process.env.PORT || 5001;

mongoose.connect(MONGOURI)
    .then(() => console.log("MongoDB Connected!"))
    .catch((err) => console.log("Connection Error:", err));

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`)
});
