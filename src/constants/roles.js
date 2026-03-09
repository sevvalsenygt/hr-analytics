export const USER_ROLES = {
  ADMIN: "admin",
  HR_MANAGER: "hr_manager",
  INTERVIEWER: "interviewer"
};

export const ROLE_PATHS = {
  [USER_ROLES.ADMIN]: "/admin/users",
  [USER_ROLES.HR_MANAGER]: "/company/dashboard",
  [USER_ROLES.INTERVIEWER]: "/dashboard"
}; 