const express = require("express");
const bcrypt = require("bcrypt");
const validator = require("validator");

const profileRouter = express.Router();
const { userAuth } = require("../middlewares/Auth");
const {
  validateProfileEdit,
  normalizeProfileEdit,
} = require("../utils/validatation");

// Never send the password hash to the browser
const toSafeUser = (user) => {
  const safeUser = user.toObject();
  delete safeUser.password;
  return safeUser;
};

//profile/view
profileRouter.get("/profile", userAuth, async (req, res) => {
  try {
    res.json(toSafeUser(req.user));
  } catch (err) {
    res.status(400).send("please log in again: " + err.message);
  }
});

profileRouter.patch("/profile/edit", userAuth, async (req, res) => {
  try {
    if (!validateProfileEdit(req)) {
      throw new Error("invalid fields");
    }

    const loggedInUser = req.user;

    const updates = normalizeProfileEdit(req.body);
    Object.keys(updates).forEach((key) => {
      loggedInUser[key] = updates[key];
    });

    await loggedInUser.save();
    res.json({
      data: toSafeUser(loggedInUser),
    });
  } catch (error) {
    res.status(400).send("some error occurred: " + error.message);
  }
});

profileRouter.patch("/profileEditPassword", userAuth, async (req, res) => {
  try {
    const { newPassword } = req.body;

    if (!validator.isStrongPassword(newPassword)) {
      throw new Error("Password is not strong enough");
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);
    req.user.password = passwordHash;
    await req.user.save();

    res.json({ message: "Password updated successfully" });
  } catch (error) {
    res.status(400).send("some error occurred: " + error.message);
  }
});

module.exports = profileRouter;
