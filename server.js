const express = require('express');
const mongoose = require('mongoose');

const app = express();

// Middleware to read JSON data
app.use(express.json());

// MongoDB connection
mongoose.connect('mongodb://127.0.0.1:27017/EmployeePayroll')
.then(() => {
    console.log("MongoDB Connected Successfully");
})
.catch((err) => {
    console.log("MongoDB Connection Error:", err);
});

// Import Employee Model
const Employee = require('./models/Employee');

// Test route
app.get('/', (req, res) => {
    res.send("Employee Payroll Management System");
});

// Task 1: Add Employee
app.post('/addEmployee', async (req, res) => {
    try {
        const employee = new Employee(req.body);

        await employee.save();

        res.status(201).json({
            message: "Employee added successfully",
            employee: employee
        });
    }
    catch (err) {
        res.status(400).json({
            error: err.message
        });
    }
});

// Task 2: Department-wise Aggregation
app.get('/departmentStats', async (req, res) => {
    try {
        const result = await Employee.aggregate([
            {
                $group: {
                    _id: "$department",
                    totalEmployees: { $sum: 1 },
                    averageSalary: { $avg: "$salary" },
                    maximumSalary: { $max: "$salary" }
                }
            }
        ]);

        res.json(result);
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Task 3: Top 3 Highest-Paid Employees

app.get('/topEmployees', async (req, res) => {
    try {
        const result = await Employee.find()
            .sort({ salary: -1 })
            .limit(3);

        res.json(result);
    }
    catch (err) {
        res.status(500).json({
            error: err.message
        });
    }
});

// Task 4: Give 10% Salary Raise

app.put('/giveRaise/:department', async (req, res) => {
    try {
        const result = await Employee.updateMany(
            { department: req.params.department },
            { $mul: { salary: 1.10 } }
        );

        res.json({
            message: "Salary increased by 10%",
            employeesUpdated: result.modifiedCount
        });
    }
    catch (err) {
        res.status(500).json({
            error: err.message
        });
    }
});

// Start server
app.listen(3000, () => {
    console.log("Server running on port 3000");
});