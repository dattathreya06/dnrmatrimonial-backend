// src/models/enquiryModel.js
const pool = require("../config/db");

const getPaginated = async (page = 1, limit = 10) => {
  const offset = (page - 1) * limit;

  try {
    const [rows] = await pool.execute(
      `SELECT 
         id,
         profile_id AS profileId,
         enquirer_name AS enquirerName, 
         enquirer_phone AS enquirerPhone,
         submitted_at AS submittedAt
       FROM enquiries 
       ORDER BY submitted_at DESC 
       LIMIT ? OFFSET ?`,
      [limit, offset]
    );

    const [[{ total }]] = await pool.execute(
      `SELECT COUNT(*) AS total FROM enquiries`
    );

    const result = {
      enquiries: rows,
      pagination: {
        total,
        totalPages: Math.ceil(total / limit),
        currentPage: page,
        limit,
      },
    };

    return result;
  } catch (error) {
    console.error("getPaginated ERROR:", error.message);
    throw error;
  }
};

const create = async ({ profileId, enquirerName, enquirerPhone }) => {

  try {
    const [result] = await pool.execute(
      "INSERT INTO enquiries (profile_id, enquirer_name, enquirer_phone) VALUES (?, ?, ?)",
      [profileId, enquirerName, enquirerPhone]
    );


    const newEnquiry = {
      id: result.insertId,
      profileId,
      enquirerName,
      enquirerPhone,
      submittedAt: new Date().toISOString(),
    };

    console.log("create returning:", newEnquiry);
    return newEnquiry;
  } catch (error) {
    console.error("create enquiry ERROR:", error.message);
    throw error;
  }
};

module.exports = { getPaginated, create };
