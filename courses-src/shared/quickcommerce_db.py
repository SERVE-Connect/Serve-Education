import sqlite3

__con__ = sqlite3.connect(":memory:")
__con__.row_factory = sqlite3.Row
__con__.executescript("""
CREATE TABLE customers (
    customer_id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    city TEXT NOT NULL,
    state TEXT NOT NULL,
    tier TEXT NOT NULL,
    signup_date TEXT NOT NULL,
    referred_by INTEGER
);

CREATE TABLE products (
    product_id INTEGER PRIMARY KEY,
    product_name TEXT NOT NULL,
    category TEXT NOT NULL,
    price_inr REAL NOT NULL,
    cost_inr REAL NOT NULL,
    stock INTEGER NOT NULL
);

CREATE TABLE orders (
    order_id INTEGER PRIMARY KEY,
    customer_id INTEGER NOT NULL,
    product_id INTEGER NOT NULL,
    qty INTEGER NOT NULL,
    order_date TEXT NOT NULL,
    status TEXT NOT NULL,
    delivery_mins INTEGER,
    payment_method TEXT NOT NULL,
    discount_pct REAL DEFAULT 0,
    FOREIGN KEY (customer_id) REFERENCES customers(customer_id),
    FOREIGN KEY (product_id) REFERENCES products(product_id)
);

CREATE TABLE employees (
    emp_id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    role TEXT NOT NULL,
    dept TEXT NOT NULL,
    manager_id INTEGER,
    salary_lakh REAL NOT NULL,
    city TEXT NOT NULL,
    hire_date TEXT NOT NULL
);

CREATE TABLE payments (
    payment_id INTEGER PRIMARY KEY,
    order_id INTEGER NOT NULL,
    amount_inr REAL NOT NULL,
    paid_status TEXT NOT NULL,
    paid_at TEXT
);

INSERT INTO customers VALUES
(1, 'Aarav Kulkarni', 'Pune', 'MH', 'Gold', '2025-01-10', NULL),
(2, 'Diya Sharma', 'Mumbai', 'MH', 'Platinum', '2025-01-14', 1),
(3, 'Rohan Nair', 'Bengaluru', 'KA', 'Silver', '2025-02-02', 1),
(4, 'Ananya Iyer', 'Chennai', 'TN', 'Gold', '2025-02-18', 2),
(5, 'Kabir Verma', 'Delhi', 'DL', 'Silver', '2025-03-05', NULL),
(6, 'Meera Joshi', 'Pune', 'MH', 'Platinum', '2025-03-11', 2),
(7, 'Siddharth Rao', 'Hyderabad', 'TS', 'Gold', '2025-04-01', 3),
(8, 'Fatima Khan', 'Mumbai', 'MH', 'Silver', '2025-04-19', 6),
(9, 'Vikram Patel', 'Ahmedabad', 'GJ', 'Bronze', '2025-05-03', NULL),
(10, 'Priya Menon', 'Kochi', 'KL', 'Gold', '2025-05-22', 4),
(11, 'Arjun Deshmukh', 'Pune', 'MH', 'Bronze', '2025-06-08', 6),
(12, 'Neha Gupta', 'Delhi', 'DL', 'Platinum', '2025-06-15', 5),
(13, 'Karan Malhotra', 'Bengaluru', 'KA', 'Silver', '2025-07-02', 3),
(14, 'Zoya Shaikh', 'Hyderabad', 'TS', 'Gold', '2025-07-20', 7),
(15, 'Ishaan Roy', 'Kolkata', 'WB', 'Bronze', '2025-08-12', NULL);

INSERT INTO products VALUES
(101, 'Alphonso Mango Box', 'Groceries', 850, 520, 40),
(102, 'Cold Brew Coffee', 'Beverages', 280, 110, 120),
(103, 'Whole Wheat Atta 5kg', 'Groceries', 320, 210, 95),
(104, 'USB-C Fast Charger', 'Electronics', 1299, 640, 35),
(105, 'Wireless Earbuds', 'Electronics', 2499, 1100, 22),
(106, 'Organic Honey 500g', 'Groceries', 450, 240, 60),
(107, 'Masala Chai Tin', 'Beverages', 350, 160, 80),
(108, 'Yoga Mat Pro', 'Fitness', 1199, 520, 30),
(109, 'Protein Oats 1kg', 'Fitness', 620, 340, 55),
(110, 'Smart LED Bulb', 'Electronics', 599, 260, 75),
(111, 'Basmati Rice 5kg', 'Groceries', 690, 460, 65),
(112, 'Sparkling Lime Pack', 'Beverages', 240, 95, 110);

INSERT INTO orders VALUES
(1001, 1, 101, 2, '2025-09-01', 'Delivered', 14, 'UPI', 0),
(1002, 2, 105, 1, '2025-09-02', 'Delivered', 19, 'Card', 10),
(1003, 3, 102, 3, '2025-09-02', 'Delivered', 12, 'UPI', 0),
(1004, 4, 104, 1, '2025-09-03', 'Delivered', 22, 'UPI', 5),
(1005, 5, 103, 2, '2025-09-04', 'Cancelled', NULL, 'COD', 0),
(1006, 6, 105, 2, '2025-09-05', 'Delivered', 16, 'Card', 15),
(1007, 1, 107, 2, '2025-09-06', 'Delivered', 11, 'UPI', 0),
(1008, 7, 108, 1, '2025-09-07', 'Delivered', 25, 'UPI', 5),
(1009, 2, 101, 3, '2025-09-08', 'Delivered', 15, 'UPI', 0),
(1010, 8, 106, 1, '2025-09-09', 'Returned', 18, 'COD', 0),
(1011, 6, 104, 2, '2025-09-10', 'Delivered', 13, 'Card', 5),
(1012, 10, 109, 2, '2025-09-11', 'Delivered', 21, 'UPI', 0),
(1013, 12, 105, 1, '2025-09-12', 'Delivered', 14, 'Card', 10),
(1014, 1, 111, 1, '2025-09-13', 'Delivered', 10, 'UPI', 0),
(1015, 3, 110, 3, '2025-09-14', 'Delivered', 17, 'UPI', 5),
(1016, 4, 102, 4, '2025-09-15', 'Delivered', 13, 'UPI', 0),
(1017, 12, 101, 2, '2025-09-16', 'Delivered', 15, 'UPI', 0),
(1018, 13, 108, 1, '2025-09-17', 'Cancelled', NULL, 'Card', 0),
(1019, 14, 106, 2, '2025-09-18', 'Delivered', 16, 'UPI', 5),
(1020, 2, 107, 3, '2025-09-19', 'Delivered', 12, 'Card', 0),
(1021, 6, 111, 2, '2025-09-20', 'Delivered', 11, 'UPI', 0),
(1022, 9, 112, 5, '2025-09-21', 'Delivered', 28, 'COD', 0),
(1023, 7, 104, 1, '2025-09-22', 'Delivered', 19, 'UPI', 0),
(1024, 1, 105, 1, '2025-09-23', 'Delivered', 15, 'Card', 10),
(1025, 10, 101, 1, '2025-09-24', 'Delivered', 18, 'UPI', 0),
(1026, 12, 109, 3, '2025-09-25', 'Delivered', 13, 'Card', 5),
(1027, 4, 110, 2, '2025-09-26', 'Delivered', 20, 'UPI', 0),
(1028, 3, 103, 1, '2025-09-27', 'Delivered', 14, 'UPI', 0),
(1029, 14, 107, 2, '2025-09-28', 'Delivered', 15, 'UPI', 0),
(1030, 2, 108, 1, '2025-09-29', 'Delivered', 17, 'Card', 5);

INSERT INTO employees VALUES
(1, 'Kavita Rao', 'VP Data', 'Leadership', NULL, 55.0, 'Bengaluru', '2021-04-01'),
(2, 'Rahul Mehta', 'Data Manager', 'Analytics', 1, 32.0, 'Pune', '2022-01-15'),
(3, 'Sneha Pillai', 'ML Manager', 'AI', 1, 36.0, 'Bengaluru', '2022-03-10'),
(4, 'Amit Joshi', 'Senior Analyst', 'Analytics', 2, 20.0, 'Pune', '2022-09-01'),
(5, 'Nisha Kapoor', 'Data Analyst', 'Analytics', 2, 13.5, 'Mumbai', '2023-05-12'),
(6, 'Dev Patel', 'BI Analyst', 'Analytics', 4, 11.0, 'Pune', '2024-02-01'),
(7, 'Tanvi Deshpande', 'Senior ML Eng', 'AI', 3, 28.0, 'Bengaluru', '2022-11-20'),
(8, 'Farhan Ali', 'ML Engineer', 'AI', 3, 19.5, 'Hyderabad', '2023-08-14'),
(9, 'Ritu Sharma', 'Data Scientist', 'AI', 7, 22.0, 'Bengaluru', '2023-10-02'),
(10, 'Suresh Kumar', 'Junior Analyst', 'Analytics', 4, 8.5, 'Delhi', '2024-07-15');

INSERT INTO payments VALUES
(501, 1001, 1700, 'Success', '2025-09-01'),
(502, 1002, 2249.1, 'Success', '2025-09-02'),
(503, 1003, 840, 'Success', '2025-09-02'),
(504, 1004, 1234.05, 'Success', '2025-09-03'),
(505, 1005, 640, 'Failed', NULL),
(506, 1006, 4248.3, 'Success', '2025-09-05'),
(507, 1007, 700, 'Success', '2025-09-06'),
(508, 1008, 1139.05, 'Success', '2025-09-07'),
(509, 1009, 2550, 'Success', '2025-09-08'),
(510, 1010, 450, 'Refunded', '2025-09-10'),
(511, 1011, 2468.1, 'Success', '2025-09-10'),
(512, 1012, 1240, 'Success', '2025-09-11'),
(513, 1013, 2249.1, 'Success', '2025-09-12'),
(514, 1014, 690, 'Success', '2025-09-13'),
(515, 1015, 1707.15, 'Success', '2025-09-14'),
(516, 1016, 1120, 'Success', '2025-09-15'),
(517, 1017, 1700, 'Success', '2025-09-16'),
(518, 1018, 1199, 'Failed', NULL),
(519, 1019, 855, 'Success', '2025-09-18'),
(520, 1020, 1050, 'Success', '2025-09-19'),
(521, 1021, 1380, 'Success', '2025-09-20'),
(522, 1022, 1200, 'Success', '2025-09-21'),
(523, 1023, 1299, 'Success', '2025-09-22'),
(524, 1024, 2249.1, 'Success', '2025-09-23'),
(525, 1025, 850, 'Success', '2025-09-24'),
(526, 1026, 1767, 'Success', '2025-09-25'),
(527, 1027, 1198, 'Success', '2025-09-26'),
(528, 1028, 320, 'Success', '2025-09-27'),
(529, 1029, 700, 'Success', '2025-09-28'),
(530, 1030, 1139.05, 'Success', '2025-09-29');
""")
