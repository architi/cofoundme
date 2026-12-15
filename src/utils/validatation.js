//api level validation function for checking req.body data

const validator = require("validator");
const {
  parseGithub,
  parseLinkedin,
  canonicalGithub,
  canonicalLinkedin,
} = require("./socialLinks");

const validateSignUp = (req) => {
  const { firstName, lastName, emailId, password } = req.body;

  if (!firstName || !lastName) {
    throw new Error("error with your name");
  } else if (!validator.isEmail(emailId)) {
    throw new Error("invalid email address");
  } else if (!validator.isStrongPassword(password)) {
    throw new Error("not a strong enough password");
  }
};

const STAGES = ["idea", "prototype", "launched", "revenue"];
const COMMITMENTS = ["full-time", "part-time", "weekends"];

// plain text fields and their maximum length
const TEXT_FIELDS = {
  profession: 60,
  building: 200,
  bring: 150,
  need: 150,
  location: 60,
};

const URL_FIELDS = ["githubUrl", "linkedinUrl"];

// Fields that may be cleared. An empty string means "remove this value".
const OPTIONAL_FIELDS = [
  "profession",
  "lastName",
  "gender",
  "about",
  "photoUrl",
  "building",
  "stage",
  "bring",
  "need",
  "commitment",
  "location",
  "githubUrl",
  "linkedinUrl",
];

const isBlank = (value) => value === undefined || value === null || value === "";

const validateProfileEdit = (req) => {
  const allowedFields = [
    "firstName",
    "lastName",
    "skills",
    "gender",
    "about",
    "photoUrl",
    "age",
    ...Object.keys(TEXT_FIELDS),
    "stage",
    "commitment",
    ...URL_FIELDS,
  ];

  const isValid = Object.keys(req.body).every((field) =>
    allowedFields.includes(field),
  );

  if (!isValid) {
    throw new Error("Invalid fields in profile update.");
  }

  if (req.body.age !== undefined) {
    const age = req.body.age;

    if (
      typeof age !== "number" ||
      !Number.isInteger(age) ||
      age < 10 ||
      age > 100
    ) {
      throw new Error("Age must be a whole number between 10 and 100.");
    }
  }

  // text fields: must be strings and not too long
  for (const [field, max] of Object.entries(TEXT_FIELDS)) {
    const value = req.body[field];
    if (isBlank(value)) continue;
    if (typeof value !== "string" || value.trim().length > max) {
      throw new Error(`${field} must be text of at most ${max} characters.`);
    }
  }

  if (!isBlank(req.body.stage) && !STAGES.includes(req.body.stage)) {
    throw new Error("Stage must be one of: " + STAGES.join(", ") + ".");
  }

  if (
    !isBlank(req.body.commitment) &&
    !COMMITMENTS.includes(req.body.commitment)
  ) {
    throw new Error(
      "Commitment must be one of: " + COMMITMENTS.join(", ") + ".",
    );
  }

  if (!isBlank(req.body.githubUrl) && !parseGithub(req.body.githubUrl)) {
    throw new Error(
      "GitHub link must be your profile, like https://github.com/yourname",
    );
  }

  if (!isBlank(req.body.linkedinUrl) && !parseLinkedin(req.body.linkedinUrl)) {
    throw new Error(
      "LinkedIn link must be your profile, like https://www.linkedin.com/in/yourname",
    );
  }

  if (req.body.skills !== undefined) {
    const skills = req.body.skills;
    if (
      !Array.isArray(skills) ||
      skills.length > 10 ||
      skills.some((s) => typeof s !== "string" || s.trim().length === 0 || s.length > 30)
    ) {
      throw new Error("Skills must be up to 10 short words or phrases.");
    }
  }

  return true;
};

// Turns the request body into the values we save.
// Empty strings on optional fields become undefined, which removes them.
const normalizeProfileEdit = (body) => {
  const updates = {};
  for (const [key, value] of Object.entries(body)) {
    if (key === "githubUrl" && !isBlank(value)) {
      updates[key] = canonicalGithub(value);
    } else if (key === "linkedinUrl" && !isBlank(value)) {
      updates[key] = canonicalLinkedin(value);
    } else if (OPTIONAL_FIELDS.includes(key)) {
      updates[key] = isBlank(value) ? undefined : value;
    } else {
      updates[key] = value;
    }
  }
  return updates;
};

module.exports = { validateSignUp, validateProfileEdit, normalizeProfileEdit };
