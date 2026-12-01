import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/architecture", "/assessments", "/career-map", "/opportunities", "/privacy", "/terms", "/login", "/register"],
        disallow: ["/api/", "/admin", "/institution", "/dashboard", "/profile"],
      },
    ],
  };
}
