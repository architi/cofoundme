const express = require("express");
const userRouter = express.Router();
const { userAuth } = require("../middlewares/Auth");
let connectionRequest = require("../models/connectionRequest");
let User = require("../models/user");

const USER_SAFE_DATA = [
  "firstName",
  "lastName",
  "photoUrl",
  "age",
  "gender",
  "skills",
  "about",
  "profession",
  "building",
  "stage",
  "bring",
  "need",
  "commitment",
  "location",
  "githubUrl",
  "linkedinUrl",
];

userRouter.get("/user/request/received", userAuth, async (req, res) => {
  try {
    //reviewing pending req means interested other users but the loggedIn user have not accepted or rejected the req yet

    const loggedInUser = req.user;
    const connectionRequests = await connectionRequest
      .find({
        toUserId: loggedInUser._id,
        status: "interested",
      })
      .populate("fromUserId", USER_SAFE_DATA)
      .sort({ createdAt: -1 });

    res.json({
      message: "data fetched successfully",
      data: connectionRequests,
    });
  } catch (err) {
    res.status(400).send("ERROR:" + err.message);
  }
});

userRouter.get("/user/connections", userAuth, async (req, res) => {
  try {
    const loggedInUser = req.user;
    const connections = await connectionRequest
      .find({
        $or: [
          { toUserId: loggedInUser._id, status: "accepted" },
          { fromUserId: loggedInUser._id, status: "accepted" },
        ],
      })
      .populate("fromUserId", USER_SAFE_DATA)
      .populate("toUserId", USER_SAFE_DATA)
      .sort({ updatedAt: -1 });

    // send the other person, plus when you connected
    const data = connections
      .filter((row) => row.fromUserId && row.toUserId) // skip deleted users
      .map((row) => {
        const other =
          row.fromUserId._id.toString() === loggedInUser._id.toString()
            ? row.toUserId
            : row.fromUserId;
        return { ...other.toObject(), connectedAt: row.updatedAt };
      });
    res.json({ data });
  } catch (err) {
    res.status(400).send("ERROR:" + err.message);
  }
});

userRouter.get("/user/feed", userAuth, async (req, res) => {
  try {
    const loggedInUser = req.user;
    //adding pagination
    const page = parseInt(req.query.page) || 1;
    let limit = parseInt(req.query.limit) || 10;
    limit = limit > 50 ? 50 : limit; //max limit is 50
    const skip = (page - 1) * limit;

    // Fetch all users except the req from or to logged-in user
    const connections = await connectionRequest.find({
      $or: [{ fromUserId: loggedInUser._id }, { toUserId: loggedInUser._id }],
    });

    const hideUserIdsFromFeed = new Set();
    connections.forEach((req) => {
      hideUserIdsFromFeed.add(req.fromUserId.toString());
      hideUserIdsFromFeed.add(req.toUserId.toString());
    });

    const feedUsers = await User.find({
      $and: [
        { _id: { $nin: Array.from(hideUserIdsFromFeed) } },
        { _id: { $ne: loggedInUser._id } },
      ],
    })
      .select(USER_SAFE_DATA)
      .skip(skip)
      .limit(limit);

    res.json({ data: feedUsers });
  } catch (err) {
    res
      .status(400)
      .json({ message: "Error fetching feed", error: err.message });
  }
});

// small numbers for the navigation badges
userRouter.get("/user/counts", userAuth, async (req, res) => {
  try {
    const userId = req.user._id;
    const [requests, connections] = await Promise.all([
      connectionRequest.countDocuments({
        toUserId: userId,
        status: "interested",
      }),
      connectionRequest.countDocuments({
        $or: [
          { toUserId: userId, status: "accepted" },
          { fromUserId: userId, status: "accepted" },
        ],
      }),
    ]);
    res.json({ requests, connections });
  } catch (err) {
    res.status(400).send("ERROR:" + err.message);
  }
});

module.exports = userRouter;
