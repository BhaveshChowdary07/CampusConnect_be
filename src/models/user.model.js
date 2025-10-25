import pool from '../config/database.js';

export const findUserByEmail = async (email) => {
  const query = `
    SELECT 
      u.user_id,
      u.email,
      u.password_hash,
      u.role,
      u.full_name,
      u.phone,
      u.profile_image_url,
      u.is_active,
      CASE 
        WHEN u.role = 'student' THEN s.student_id
        WHEN u.role = 'faculty' THEN f.faculty_id
        WHEN u.role = 'admin' THEN a.admin_id
        WHEN u.role = 'recruiter' THEN r.recruiter_id
      END as profile_id,
      CASE 
        WHEN u.role = 'student' THEN s.enrollment_number
        WHEN u.role = 'faculty' THEN f.employee_id
      END as identifier,
      CASE 
        WHEN u.role = 'student' THEN s.department
        WHEN u.role = 'faculty' THEN f.department
        WHEN u.role = 'admin' THEN a.department
      END as department
    FROM users u
    LEFT JOIN students s ON u.user_id = s.student_id AND u.role = 'student'
    LEFT JOIN faculty f ON u.user_id = f.faculty_id AND u.role = 'faculty'
    LEFT JOIN admins a ON u.user_id = a.admin_id AND u.role = 'admin'
    LEFT JOIN recruiters r ON u.user_id = r.recruiter_id AND u.role = 'recruiter'
    WHERE u.email = $1
  `;
  
  const result = await pool.query(query, [email]);
  return result.rows[0];
};

export const findUserById = async (userId) => {
  const query = 'SELECT * FROM users WHERE user_id = $1';
  const result = await pool.query(query, [userId]);
  return result.rows[0];
};
