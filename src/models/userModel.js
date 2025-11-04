const pool = require("../config/db");

// ---------- CREATE ----------
const createUser = async (userData) => {
  const {
    name,
    fatherName,
    motherName,
    education,
    workingAs,
    marriageType,
    phone,
    gender,
    dob,
    age,
    caste,
    religion,
    city,
  } = userData;

  const query = `
    INSERT INTO users (
      name, father_name, mother_name, education, working_as, marriage_type,
      phone, gender, dob, age, caste, religion, city
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  const [result] = await pool.execute(query, [
    name,
    fatherName,
    motherName,
    education,
    workingAs,
    marriageType,
    phone,
    gender,
    dob,
    age,
    caste,
    religion,
    city,
  ]);

  return { id: result.insertId, ...userData, is_available: 1, is_deleted: 0 };
};

// ---------- READ (paginated) ----------
// src/models/userModel.js

const getPaginated = async (page = 1, limit = 10, onlyAvailable = false) => {
  const offset = (page - 1) * limit;

  // Build SELECT with proper aliases (snake_case → camelCase)
  let sql = `
    SELECT
      id,
      name,
      father_name      AS fatherName,
      mother_name      AS motherName,
      education,
      working_as       AS workingAs,
      marriage_type    AS marriageType,
      phone,
      gender,
      dob,
      age,
      caste,
      religion,
      city,
      created_at       AS registeredAt,
      is_available     AS isAvailable,   -- THIS FIXES THE BUG
      is_deleted       AS isDeleted
    FROM users
    WHERE is_deleted = 0
  `;

  const params = [];

  // Optional: only show available profiles
  if (onlyAvailable) {
    sql += ` AND is_available = 1`;
  }

  // Add pagination
  sql += ` ORDER BY created_at DESC LIMIT ? OFFSET ?`;
  params.push(limit, offset);

  // Execute main query
  const [rows] = await pool.execute(sql, params);

  // Count total (same filters)
  const countSql = `
    SELECT COUNT(*) AS total
    FROM users
    WHERE is_deleted = 0
    ${onlyAvailable ? "AND is_available = 1" : ""}
  `;
  const [[{ total }]] = await pool.execute(countSql);

  return {
    users: rows,
    pagination: {
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      limit,
    },
  };
};

// ---------- READ SINGLE ----------
const getById = async (id) => {
  const [rows] = await pool.execute(
    "SELECT * FROM users WHERE id = ? AND is_deleted = 0",
    [id]
  );
  return rows[0];
};

// ---------- UPDATE AVAILABILITY ----------
const toggleAvailability = async (id, isAvailable) => {
  await pool.execute(
    "UPDATE users SET is_available = ? WHERE id = ? AND is_deleted = 0",
    [isAvailable ? 1 : 0, id]
  );
  return { id, is_available: isAvailable };
};

// ---------- SOFT DELETE ----------
const softDelete = async (id) => {
  await pool.execute("UPDATE users SET is_deleted = 1 WHERE id = ?", [id]);
};

// ---------- SEARCH WITH FILTERS ----------
const search = async ({
  minAge,
  maxAge,
  caste,
  religion,
  city,
  page = 1,
  limit = 10,
}) => {
  const offset = (page - 1) * limit;
  let sql = `SELECT * FROM users WHERE is_deleted = 0`;
  const params = [];

  if (minAge) {
    sql += ` AND age >= ?`;
    params.push(minAge);
  }
  if (maxAge) {
    sql += ` AND age <= ?`;
    params.push(maxAge);
  }
  if (caste) {
    sql += ` AND caste = ?`;
    params.push(caste);
  }
  if (religion) {
    sql += ` AND religion = ?`;
    params.push(religion);
  }
  if (city) {
    sql += ` AND city LIKE ?`;
    params.push(`%${city}%`);
  }

  sql += ` ORDER BY created_at DESC LIMIT ? OFFSET ?`;
  params.push(limit, offset);

  const [rows] = await pool.execute(sql, params);

  const countSql = sql
    .split("LIMIT")[0]
    .replace("SELECT *", "SELECT COUNT(*) AS total");
  const [[{ total }]] = await pool.execute(countSql, params.slice(0, -2));

  return {
    users: rows,
    pagination: {
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      limit,
    },
  };
};
const getPublicById = async (id) => {
  const [rows] = await pool.execute(
    `SELECT 
       id, name, father_name AS fatherName, mother_name AS motherName,
       education, working_as AS workingAs, marriage_type AS marriageType,
       phone, gender, dob, age, caste, religion, city,
       is_available AS isAvailable, created_at AS registeredAt
     FROM users 
     WHERE id = ? AND is_deleted = 0 AND is_available = 1`,
    [id]
  );
  return rows[0] || null;
};
module.exports = {
  createUser,
  getPaginated,
  getById,
  toggleAvailability,
  softDelete,
  search,
  getPublicById
};
