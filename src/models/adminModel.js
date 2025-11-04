const pool = require("../config/db");
const bcrypt = require("bcryptjs");

const findByEmail = async (email) => {
  const [rows] = await pool.execute("SELECT * FROM admins WHERE email = ?", [
    email,
  ]);
  return rows[0];
};

const createAdmin = async (email, plainPassword) => {
  const hashed = await bcrypt.hash(plainPassword, 10);
  const [result] = await pool.execute(
    "INSERT INTO admins (email, password) VALUES (?, ?)",
    [email, hashed]
  );
  return { id: result.insertId, email };
};

module.exports = { findByEmail, createAdmin };
