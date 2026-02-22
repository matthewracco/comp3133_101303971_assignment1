const User = require('../models/User');
const Employee = require('../models/Employee');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const resolvers = {
  Query: {
    login: async (_, { usernameOrEmail, password }) => {
      const user = await User.findOne({ 
        $or: [{ username: usernameOrEmail }, { email: usernameOrEmail }] 
      });
      if (!user) throw new Error('User not found');
      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) throw new Error('Invalid password');
      const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET || 'secret');
      return { token, user };
    },
    getAllEmployees: async () => Employee.find(),
    searchEmployeeByEid: async (_, { id }) => Employee.findById(id),
    searchEmployeeByDesignationOrDepartment: async (_, { designation, department }) => {
      return Employee.find({
        $or: [
          { designation: designation || null },
          { department: department || null }
        ]
      });
    }
  },
  Mutation: {
    signup: async (_, { username, email, password }) => {
      const exists = await User.findOne({ $or: [{ username }, { email }] });
      if (exists) throw new Error('User already exists');
      const user = new User({ username, email, password });
      await user.save();
      return user;
    },
    addEmployee: async (_, { input }) => {
      const exists = await Employee.findOne({ email: input.email });
      if (exists) throw new Error('Employee email already exists');
      const employee = new Employee(input);
      await employee.save();
      return employee;
    },
    updateEmployee: async (_, { id, input }) => {
      const employee = await Employee.findByIdAndUpdate(id, input, { new: true });
      if (!employee) throw new Error('Employee not found');
      return employee;
    },
    deleteEmployee: async (_, { id }) => {
      const deleted = await Employee.findByIdAndDelete(id);
      if (!deleted) throw new Error('Employee not found');
      return 'Employee deleted successfully';
    }
  }
};

module.exports = resolvers;