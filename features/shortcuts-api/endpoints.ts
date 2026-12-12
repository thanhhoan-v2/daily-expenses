/** Served at GET /api so a person or agent can see what the API does. Keep in sync with the route files. */
export const ENDPOINTS = {
  auth: "Every call needs ?token=<API_TOKEN> (or header Authorization: Bearer <API_TOKEN>).",
  expenses: {
    "GET /api/expenses?month=YYYY-MM": "List a month (default this month) with total and budget left.",
    "GET /api/expenses/add?amount=35000&category=Coffee&note=&date=YYYY-MM-DD": "Add. category is a name or id; date defaults to today.",
    "GET /api/expenses/get?id=<id|last>": "One expense.",
    "GET /api/expenses/update?id=<id|last>&amount=&category=&note=&date=": "Change only the fields given; note= (empty) clears the note.",
    "GET /api/expenses/delete?id=<id|last>": "Delete.",
  },
  categories: {
    "GET /api/categories": "List active categories.",
    "GET /api/categories/add?name=Coffee&icon=coffee": "Add. icon is optional.",
    "GET /api/categories/update?category=<name|id>&name=&icon=": "Rename or change icon.",
    "GET /api/categories/delete?category=<name|id>": "Remove (past expenses keep it).",
  },
} as const;
