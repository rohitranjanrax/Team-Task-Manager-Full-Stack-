const roleMiddleware = (...roles) => {
  return (req, res, next) => {
    try {
      // 🔒 Check authentication first
      if (!req.user) {
        return res.status(401).json({
          message: "Not authenticated - token missing or invalid",
        });
      }

      // 🔒 Check role exists
      if (!req.user.role) {
        return res.status(403).json({
          message: "User role not found in token",
        });
      }

      // 🔒 Role authorization check
      if (!roles.includes(req.user.role)) {
        return res.status(403).json({
          message: `Access denied. Required role: ${roles.join(", ")}`,
          yourRole: req.user.role,
        });
      }

      next();
    } catch (error) {
      console.error("Role middleware error:", error);

      return res.status(500).json({
        message: "Server error in role check",
      });
    }
  };
};

module.exports = roleMiddleware;