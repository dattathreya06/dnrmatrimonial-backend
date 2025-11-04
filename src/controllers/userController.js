const {
  createUser,
  getPaginated,
  getById,
  toggleAvailability,
  softDelete,
  search,
} = require("../models/userModel");
const { getPublicById } = require("../models/userModel");
const { create: createEnquiry } = require("../models/enquiryModel");

const registerUser = async (req, res) => {
  try {
    const userData = req.body;

    // Server-side validation (complements frontend)
    const requiredFields = [
      "name",
      "fatherName",
      "motherName",
      "education",
      "workingAs",
      "marriageType",
      "phone",
      "gender",
      "dob",
      "age",
      "caste",
      "religion",
      "city",
    ];
    for (const field of requiredFields) {
      if (!userData[field]) {
        return res.status(400).json({ message: `${field} is required` });
      }
    }

    if (userData.phone.length < 10) {
      return res
        .status(400)
        .json({ message: "Valid phone number is required" });
    }

    // Age validation (simple check)
    const calculatedAge = Math.floor(
      (new Date() - new Date(userData.dob)) / (1000 * 60 * 60 * 24 * 365)
    );
    if (parseInt(userData.age) !== calculatedAge) {
      return res.status(400).json({ message: "Age does not match DOB" });
    }

    const newUser = await createUser(userData);
    res
      .status(201)
      .json({ message: "User registered successfully", user: newUser });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res
        .status(409)
        .json({ message: "Phone number already registered" });
    }
    console.error("Registration error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

const listUsers = async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  try {
    const result = await getPaginated(page, limit);
    res.json({ data: result });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

const getUser = async (req, res) => {
  const { id } = req.params;
  try {
    const user = await getById(id);
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json({ data: user });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

const updateAvailability = async (req, res) => {
  const { id } = req.params;
  const { isAvailable } = req.body;
  if (typeof isAvailable !== "boolean") {
    return res.status(400).json({ message: "isAvailable boolean required" });
  }
  try {
    await toggleAvailability(id, isAvailable);
    res.json({ message: "Availability updated" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

const deleteUser = async (req, res) => {
  const { id } = req.params;
  try {
    await softDelete(id);
    res.json({ message: "Profile deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

const searchUsers = async (req, res) => {
  const { minAge, maxAge, caste, religion, city, page, limit } = req.query;
  try {
    const result = await search({
      minAge: minAge ? parseInt(minAge) : undefined,
      maxAge: maxAge ? parseInt(maxAge) : undefined,
      caste,
      religion,
      city,
      page: parseInt(page) || 1,
      limit: parseInt(limit) || 10,
    });
    res.json({ data: result });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

const getPublicProfile = async (req, res) => {
  const { id } = req.params;
  try {
    const profile = await getPublicById(id);
    if (!profile) {
      return res
        .status(404)
        .json({ message: "Profile not found or unavailable" });
    }
    res.json({ data: profile });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

const submitEnquiry = async (req, res) => {
  const { profileId, name, phone } = req.body;

  if (!profileId || !name || !phone) {
    return res.status(400).json({ message: "All fields required" });
  }

  if (phone.length < 10) {
    return res.status(400).json({ message: "Valid phone required" });
  }

  try {
    // Optional: Check if profile exists and is available
    const profile = await getPublicById(profileId);
    if (!profile) {
      return res.status(400).json({ message: "Profile not available" });
    }

    const enquiry = await createEnquiry({
      profileId,
      enquirerName: name,
      enquirerPhone: phone,
    });

    res.status(201).json({ message: "Enquiry submitted", data: enquiry });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};
module.exports = {
  registerUser,
  listUsers,
  getUser,
  updateAvailability,
  deleteUser,
  searchUsers,
  getPublicProfile,
  submitEnquiry,
};
