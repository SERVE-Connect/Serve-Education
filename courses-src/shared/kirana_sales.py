"""Shared messy Indian Kirana / Quick-Commerce dataset for Phases 4-6."""

RAW_ORDERS = [
    {"id": 1, "city": "  pune ",     "cat": "Groceries",   "price": 850.0,  "qty": 2, "rating": 4.8, "mins": 14, "date": "2025-09-01", "review": "Super fast delivery, fresh Alphonso!"},
    {"id": 2, "city": "Mumbai",      "cat": "Electronics", "price": 2499.0, "qty": 1, "rating": 4.5, "mins": 19, "date": "2025-09-02", "review": "Great sound quality earbuds worth it"},
    {"id": 3, "city": "BENGALURU",   "cat": "Beverages",   "price": 280.0,  "qty": 3, "rating": None,"mins": 12, "date": "2025-09-02", "review": "Cold brew was chilled and nice"},
    {"id": 4, "city": "Chennai",     "cat": "Electronics", "price": None,   "qty": 1, "rating": 4.2, "mins": 22, "date": "2025-09-03", "review": "Charger arrived slightly late but good"},
    {"id": 5, "city": "Delhi",       "cat": "Groceries",   "price": 320.0,  "qty": 2, "rating": 2.0, "mins": 48, "date": "2025-09-04", "review": "Very late delivery, bag torn bad"},
    {"id": 6, "city": "Pune",        "cat": "Electronics", "price": 2499.0, "qty": 2, "rating": 4.9, "mins": 15, "date": "2025-09-05", "review": "Awesome fast service in Baner!"},
    {"id": 7, "city": "Pune",        "cat": "Beverages",   "price": 350.0,  "qty": 2, "rating": 4.7, "mins": 11, "date": "2025-09-06", "review": "Masala chai aroma is amazing"},
    {"id": 8, "city": "Hyderabad",   "cat": "Fitness",     "price": 1199.0, "qty": 1, "rating": 4.1, "mins": 25, "date": "2025-09-07", "review": "Sturdy yoga mat, slightly slow"},
    {"id": 9, "city": "Mumbai",      "cat": "Groceries",   "price": 850.0,  "qty": 3, "rating": 4.6, "mins": 15, "date": "2025-09-08", "review": "Fresh sweet mangoes loved it"},
    {"id": 10,"city": "mumbai",      "cat": "Groceries",   "price": 450.0,  "qty": 1, "rating": 3.0, "mins": 18, "date": "2025-09-09", "review": "Okay honey jar, sealed well"},
    {"id": 11,"city": "Pune",        "cat": "Electronics", "price": 1299.0, "qty": 2, "rating": 4.4, "mins": 13, "date": "2025-09-10", "review": "Fast charging works perfect"},
    {"id": 12,"city": "Kochi",       "cat": "Fitness",     "price": 620.0,  "qty": 2, "rating": None,"mins": 21, "date": "2025-09-11", "review": "Tasty oats pack arrived safe"},
    {"id": 13,"city": "Delhi",       "cat": "Electronics", "price": 2499.0, "qty": 1, "rating": 4.3, "mins": 14, "date": "2025-09-12", "review": "Good bass earbuds quick delivery"},
    {"id": 14,"city": "Pune",        "cat": "Groceries",   "price": 690.0,  "qty": 1, "rating": 4.8, "mins": 10, "date": "2025-09-13", "review": "Record 10 min delivery brilliant!"},
    {"id": 15,"city": "Bengaluru",   "cat": "Electronics", "price": 599.0,  "qty": 3, "rating": 3.8, "mins": 17, "date": "2025-09-14", "review": "Smart bulb app took time"},
    {"id": 16,"city": "Pune",        "cat": "Groceries",   "price": 850.0,  "qty": 2, "rating": 4.8, "mins": 14, "date": "2025-09-01", "review": "Super fast delivery, fresh Alphonso!"},  # duplicate of id=1!
    {"id": 17,"city": "Mumbai",      "cat": "Electronics", "price": 99999.0,"qty": 1, "rating": 4.0, "mins": 18, "date": "2025-09-15", "review": "Data entry glitch price outlier"},       # extreme price outlier!
    {"id": 18,"city": "Ahmedabad",   "cat": "Beverages",   "price": 240.0,  "qty": 5, "rating": 3.5, "mins": 16, "date": "2025-09-16", "review": "Lime pack nice for summer"},
]

MONTHLY_SALES = [
    ("2025-01", 120), ("2025-02", 132), ("2025-03", 145), ("2025-04", 160),
    ("2025-05", 178), ("2025-06", 155), ("2025-07", 168), ("2025-08", 182),
    ("2025-09", 210), ("2025-10", 295), ("2025-11", 340), ("2025-12", 315),
]
