const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const JWT_SECRET = process.env.JWT_SECRET;
const COOKIE_MAX_AGE = 7 * 24 * 60 * 60 * 1000; // 7 días

const buildToken = (user) => jwt.sign(
    { id: user.id, nombre: user.nombre, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: '7d' }
);

const setAuthCookie = (res, token) => {
    res.cookie('token', token, {
        httpOnly: true,
        sameSite: 'lax',
        secure: false,
        maxAge: COOKIE_MAX_AGE
    });
};

exports.register = async (req, res) => {
    try {
        const { nombre, email, password, role } = req.body;

        if (!nombre || !email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Nombre, email y password son requeridos',
                data: null
            });
        }

        const existing = await User.findOne({ where: { email } });
        if (existing) {
            return res.status(409).json({
                success: false,
                message: 'Ya existe un usuario con ese email',
                data: null
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const finalRole = role === 'ADMIN' ? 'ADMIN' : 'CUSTOMER';

        const user = await User.create({
            nombre,
            email,
            password: hashedPassword,
            role: finalRole
        });

        const token = buildToken(user);
        setAuthCookie(res, token);

        res.status(201).json({
            success: true,
            message: 'Usuario registrado correctamente',
            data: { id: user.id, nombre: user.nombre, email: user.email, role: user.role }
        });
    } catch (error) {
        console.error('Error al registrar usuario:', error);
        res.status(500).json({
            success: false,
            message: 'Error al registrar usuario',
            data: null
        });
    }
};

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Email y password son requeridos',
                data: null
            });
        }

        const user = await User.findOne({ where: { email } });
        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Credenciales inválidas',
                data: null
            });
        }

        const validPassword = await bcrypt.compare(password, user.password);
        if (!validPassword) {
            return res.status(401).json({
                success: false,
                message: 'Credenciales inválidas',
                data: null
            });
        }

        const token = buildToken(user);
        setAuthCookie(res, token);

        res.json({
            success: true,
            message: 'Inicio de sesión correcto',
            data: { id: user.id, nombre: user.nombre, email: user.email, role: user.role }
        });
    } catch (error) {
        console.error('Error al iniciar sesión:', error);
        res.status(500).json({
            success: false,
            message: 'Error al iniciar sesión',
            data: null
        });
    }
};

exports.logout = (req, res) => {
    res.clearCookie('token');
    res.json({
        success: true,
        message: 'Sesión cerrada correctamente',
        data: null
    });
};

exports.me = async (req, res) => {
    res.json({
        success: true,
        message: 'Usuario autenticado',
        data: req.user
    });
};
