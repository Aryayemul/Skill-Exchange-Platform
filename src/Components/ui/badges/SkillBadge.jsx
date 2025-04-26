import React from "react";

const SkillBadge = ({ skill, type }) => (
  <span
    className={`px-1.5 py-0.5 rounded-full text-xs font-medium ${
      type === "offer"
        ? "bg-blue-50 text-blue-800"
        : "bg-purple-50 text-purple-800"
    }`}
    style={{ border: '1px solid', borderColor: type === "offer" ? 'rgba(59, 130, 246, 0.2)' : 'rgba(168, 85, 247, 0.2)' }}
  >
    {skill}
  </span>
);

export default SkillBadge; 