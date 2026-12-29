const { requireRole } = require("./auth");

/**
 * HostelMate-only Super Admin authorization guard.
 * Strictly allows ONLY the authenticated HostelMate `super_admin` role.
 * Rejects ordinary `admin`, `owner`, `warden`, `cook`, `accountant`,
 * and any external or non-HostelMate roles.
 */
const superAdminOnly = (req, res, next) => {
  const wrapper = requireRole(["super_admin"]);
  wrapper(req, res, () => {
    const role = String(req.user?.role || "").toLowerCase().trim();
    if (role !== "super_admin") {
      return res.status(403).json({
        success: false,
        message: "Forbidden: HostelMate Super Admin access required.",
      });
    }
    return next();
  });
};

module.exports = superAdminOnly;
