// const { default: mongoose } = require("mongoose");
const validator = require("validator"); // built in fn that helps with validation for fields
const mongoose = require("mongoose");
const { parseGithub, parseLinkedin } = require("../utils/socialLinks");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");

// userSchema is class
const userSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: true,
      minLength: 3,
      maxLength: 15,
    },

    lastName: {
      type: String,
      minLength: 3,
      maxLength: 15,
    },

    age: {
      type: Number,
      min: [10, "Age must be at least 10."],
      max: [100, "Age cannot exceed 100."],
    },

    emailId: {
      type: String,
      required: true,
      minLength: 2,
      maxLength: 40,
      trim: true,
      unique: true,
      lowercase: true,
      validate(value) {
        if (!validator.isEmail(value)) {
          throw new Error("invalid email address:" + value);
        }
      },
    },

    password: {
      type: String,
      minLength: 2,
      required: true,
      validate(value) {
        if (!validator.isStrongPassword(value)) {
          throw new Error("Oops! not a strong password, try again" + value);
        }
      },
    },

    skills: {
      type: [String],
    },

    gender: {
      type: String,
      enum: {
        values: ["male", "female", "others"],
        message: `gender data is not valid, please try again`,
      },
    },

    about: {
      type: String,
      maxLength: 300,
      trim: true,
    },

    photoUrl: {
      type: String,
      trim: true, 
    },

    
    building: {
      type: String,
      maxLength: 200,
      trim: true,
    },

    
    profession: {
      type: String,
      maxLength: 60,
      trim: true,
    },

    stage: {
      type: String,
      enum: {
        values: ["idea", "prototype", "launched", "revenue"],
        message: `stage is not valid, please try again`,
      },
    },

    // what they bring to a team / what they are looking for
    bring: {
      type: String,
      maxLength: 150,
      trim: true,
    },

    need: {
      type: String,
      maxLength: 150,
      trim: true,
    },

    commitment: {
      type: String,
      enum: {
        values: ["full-time", "part-time", "weekends"],
        message: `commitment is not valid, please try again`,
      },
    },

    location: {
      type: String,
      maxLength: 60,
      trim: true,
    },

    githubUrl: {
      type: String,
      trim: true,
      maxLength: 200,
      validate(value) {
        if (!parseGithub(value)) {
          throw new Error(
            "GitHub link must be a profile link like https://github.com/yourname",
          );
        }
      },
    },

    linkedinUrl: {
      type: String,
      trim: true,
      maxLength: 200,
      validate(value) {
        if (!parseLinkedin(value)) {
          throw new Error(
            "LinkedIn link must be a profile link like https://www.linkedin.com/in/yourname",
          );
        }
      },
    },
  },
  { timestamps: true }, 
);

//jwt token offloaded here to make cause it is closely related to user and called back in login api

userSchema.methods.getJWT = async function () {
  const user = this;

  const token = jwt.sign({ _id: user._id }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });

  return token;
};

//takes in the password by user and compare it from the db's hashed password to match
userSchema.methods.validatePassword = async function (passwordByUser) {
  const user = this;
  const passwordHash = user.password;

  const isMatch = await bcrypt.compare(passwordByUser, passwordHash);
  return isMatch;
};

//User is an instance/model of the class userSchema
const User = mongoose.model("User", userSchema);
module.exports = User;
