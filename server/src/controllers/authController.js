const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/userModel');

exports.registerUser = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({ message: 'Please fill all the fields' });
        }

        const isUserExists = await User.findOne({ email: email.trim().toLowerCase() });
        console.log('isUserExists:', isUserExists);

        if (isUserExists) {
            return res.status(400).json({ message: 'User already exists' });
        }

        const salt = await bcrypt.genSaltSync(10);
        const hashedPassword = await bcrypt.hashSync(password, salt);

        const newUser = new User({
            name: name.trim(),
            email: email.trim().toLowerCase(),
            password: hashedPassword,
        });

        const savedUser = await User.create(newUser);

        res.status(201).json({ message: 'User registered successfully', user: savedUser });
    } catch (error) {
        res.status(500).json({ message: 'Internal server error' });
    }
}

exports.loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: 'Please fill all the fields' });
        }

        const user = await User.findOne({ email: email.trim().toLowerCase() });
        const isPasswordValid = user ? await bcrypt.compareSync(password, user.password) : false;

        if (!user || !isPasswordValid) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '1d' });

        res.status(200).json({
            message: 'Login successful',
            data: {
                token,
                user: { id: user._id, name: user.name, email: user.email }
            }
        });

    } catch (error) {
        res.status(500).json({ message: 'Internal server error' });
    }
}