const express = require("express");
const bcrypt = require("bcrypt");
const validator = require("validator");

const profileRouter = express.Router();
const { userAuth } = require("../middlewares/Auth");
const {
  validateProfileEdit,
  normalizeProfileEdit,
} = require("../utils/validatation");
const {
  parseGithub,
  githubProfileExists,
} = require("../utils/socialLinks");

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

    // a GitHub profile must really exist (skipped if GitHub can't be reached)
    if (updates.githubUrl && updates.githubUrl !== loggedInUser.githubUrl) {
      const exists = await githubProfileExists(parseGithub(updates.githubUrl));
      if (exists === false) {
        throw new Error("We couldn't find that GitHub profile. Check the link.");
      }
    }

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
