const express = require("express");
const bodyParser = require("body-parser");
const { randomBytes, scryptSync } = require("crypto");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(bodyParser.json({ limit: "100kb" }));

// Passwords are salted and hashed; never return or log password material.
const users = [];

function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

function publicUser(user) {
  const { passwordHash, ...safeUser } = user;
  return safeUser;
}

app.get("/users", (req, res) => {
  res.status(200).json({
    message: "Users retrieved successfully",
    users: users.map(publicUser),
  });
});

app.post("/signup", (req, res) => {
  const { username, email, password, dob } = req.body || {};

  if (typeof username !== "string" || !username.trim()) {
    return res.status(400).json({ error: "Username cannot be empty" });
  }
  if (typeof email !== "string" || !email.trim()) {
    return res.status(400).json({ error: "Email cannot be empty" });
  }
  if (users.some((user) => user.email.toLowerCase() === email.trim().toLowerCase())) {
    return res.status(409).json({ error: "Email is already registered" });
  }
  if (typeof password !== "string" || password.length < 8 || password.length > 128) {
    return res.status(400).json({ error: "Password must be between 8 and 128 characters" });
  }
  if (typeof dob !== "string" || !dob.trim()) {
    return res.status(400).json({ error: "Date of Birth cannot be empty" });
  }

  const newUser = {
    id: users.length + 1,
    username: username.trim(),
    email: email.trim().toLowerCase(),
    passwordHash: hashPassword(password),
    dob: dob.trim(),
  };
  users.push(newUser);
  console.log("New user created:", { id: newUser.id, email: newUser.email });

  return res.status(201).json({
    message: "Signup successful",
    user: publicUser(newUser),
  });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
