const express = require("express");
const app = express();
const ConnectDB = require("./config/database");
const cookieParser = require("cookie-parser");
const cors = require("cors");
require("dotenv").config();
require("./utils/cronjob");

app.use(
  cors({
    origin: "http://localhost:5173", //frontend port
    credentials: true,
  }),
);
app.use(express.json());
app.use(cookieParser());


const authRouter = require("./routes/auth");
const profileRouter = require("./routes/profile");
const requestRouter = require("./routes/request");
const userRouter = require("./routes/user");
// const paymentRouter = require("./routes/payment");

//connecting the routers to the main app
app.use("/", authRouter);
app.use("/", profileRouter); 
app.use("/", requestRouter);
app.use("/", userRouter);
// app.use("/", paymentRouter);


ConnectDB()
  .then(() => {
    console.log("database is connected and only THEN the server is listening");
    app.listen(process.env.PORT, () => {
      console.log("Server is listening / running on port " + process.env.PORT);
    });
  })
  .catch((error) => {
    console.log("caught an error in connecting the database due to:" + error.message);
});
