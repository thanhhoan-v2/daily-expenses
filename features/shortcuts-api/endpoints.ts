/** Served at GET /api so a person or agent can see what the API does. Keep in sync with the route files. */
export const ENDPOINTS = {
  expenses: {
    "GET /api/expenses?month=YYYY-MM": "List a month (default this month) with total, budget left and balance (the money you have now, all months together; null when not tracked).",
    "GET /api/expenses/add?amount=35000&category=Coffee&note=&date=YYYY-MM-DD": "Add. amount: 35, 35k, 35.000 or 35000đ all mean 35.000 ₫; a bare number under 10000 is thousands. category is a name or id; leave it out (or send Default) for the default category set in Settings. date defaults to today and may be in the future.",
    "GET /api/expenses/add?text=45k phở bò #Em&date=": "Add from one line, as in the text editor. Without #category: the one last used for that note, else the default.",
    "GET /api/expenses/get?id=<id|last>": "One expense.",
    "GET /api/expenses/update?id=<id|last>&amount=&category=&note=&date=": "Change only the fields given; note= (empty) clears the note.",
    "GET /api/expenses/delete?id=<id|last>": "Delete.",
  },
  app: {
    "GET /api/version?month=YYYY-MM": "A short code that changes when anything in the month changes. The app polls it.",
  },
  categories: {
    "GET /api/categories": "List active categories. default is the default one; choices is a ready-made list for Choose from List.",
    "GET /api/categories/add?name=Coffee&icon=coffee": "Add. icon is optional.",
    "GET /api/categories/update?category=<name|id>&name=&icon=": "Rename or change icon.",
    "GET /api/categories/delete?category=<name|id>": "Remove (past expenses keep it).",
  },
} as const;
