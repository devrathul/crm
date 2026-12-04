const Customer = require('../models/customerModel')
const mongoose = require('mongoose');

const isValidId = (id) => mongoose.isValidObjectId(id);

exports.createCustomer = async (req, res) => {

    const { name, email, phone, company, address, notes } = req.body

    if (!name?.trim() || !email?.trim()) {
        return res.status(400).json({ message: 'Name and email are required' });
    }

    const customer = await Customer.create({
        owner: req.user._id,
        name,
        email,
        phone,
        company,
        address,
        notes,
    });

    return res.status(201).json({
        message: 'Customer created successfully',
        data: { customer }
    });

};

exports.getCustomers = async (req, res) => {
    const customers = await Customer.find({ owner: req.user._id }).sort({ createdAt: -1 });
    return res.status(200).json({ data: { customers } });
};

exports.getCustomer = async (req, res) => {

    if (!isValidId(req.params.id)) {
        return res.status(400).json({ message: 'Invalid customer ID' });
    }

    const customer = await Customer.findOne({
        _id: req.params.id,
        owner: req.user._id
    });
    if (!customer) {
        return res.status(404).json({ message: 'Customer not found' });
    }

    return res.status(200).json({ data: { customer } });
};

exports.updateCustomer = async (req, res) => {
    if (!isValidId(req.params.id)) {
        return res.status(400).json({ message: 'Invalid customer ID' });
    }

    const allowedFields = ['name', 'email', 'phone', 'company', 'address', 'notes'];
    const updates = Object.fromEntries(
        Object.entries(req.body || {}).filter(([key]) => allowedFields.includes(key))
    );
    if (Object.keys(updates).length === 0) {
        return res.status(400).json({ message: 'At least one valid customer field is required' });
    }

    const customer = await Customer.findOneAndUpdate(
        { _id: req.params.id, owner: req.user._id },
        { $set: updates },
        { new: true, runValidators: true }
    );
    if (!customer) {
        return res.status(404).json({ message: 'Customer not found' });
    }

    return res.status(200).json({
        message: 'Customer updated successfully',
        data: { customer }
    });
};

exports.deleteCustomer = async (req, res) => {
    
    if (!isValidId(req.params.id)) {
        return res.status(400).json({ message: 'Invalid customer ID' });
    }

    const customer = await Customer.findOneAndDelete({
        _id: req.params.id,
        owner: req.user._id
    });

    if (!customer) {
        return res.status(404).json({ message: 'Customer not found' });
    }

    return res.status(200).json({ message: 'Customer deleted successfully' });
};