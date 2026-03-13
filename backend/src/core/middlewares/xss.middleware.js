import sanitizeHtml from "sanitize-html";

const sanitizeNode = (obj) => {
  for (const key in obj) {
    if (typeof obj[key] === "string") {
      // Strips out malicious script tags but allows safe text
      obj[key] = sanitizeHtml(obj[key]);
    } else if (typeof obj[key] === "object" && obj[key] !== null) {
      sanitizeNode(obj[key]); // Recursive call for nested objects
    }
  }
};

export const xssSanitizer = (req, res, next) => {
  if (req.body) sanitizeNode(req.body);
  if (req.query) sanitizeNode(req.query);
  if (req.params) sanitizeNode(req.params);
  next();
};
