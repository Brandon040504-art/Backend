const express = require('express')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const Usuario = require('../models/User')
const authMiddleware = require('../middleware/auth')
const router = express.Router()

// Registro
router.post('/register', async (req, res) => {
  try {
    const { nombre, email, password, rol } = req.body
    const hashedPassword = await bcrypt.hash(password, 10)
    const nuevoUsuario = new Usuario({ nombre, email, password: hashedPassword, rol })
    await nuevoUsuario.save()
    res.status(201).json({ message: 'Usuario registrado' })
  } catch (err) {
    res.status(500).json({ error: 'Error al registrar usuario' })
  }
})

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body
    const usuario = await Usuario.findOne({ email })
    if (!usuario) return res.status(404).json({ error: 'Usuario no encontrado' })

    const esValido = await bcrypt.compare(password, usuario.password)
    if (!esValido) return res.status(401).json({ error: 'Credenciales inválidas' })

    const token = jwt.sign({ id: usuario._id, rol: usuario.rol }, process.env.JWT_SECRET, { expiresIn: '1d' })
    res.json({ token })
  } catch (err) {
    res.status(500).json({ error: 'Error al iniciar sesión' })
  }
})

// Obtener usuario actual
router.get('/me', authMiddleware, async (req, res) => {
  try {
    const usuario = await Usuario.findById(req.user.id).select('-password')
    res.json(usuario)
  } catch (err) {
    res.status(500).json({ error: 'Error al obtener usuario' })
  }
})

// Listar usuarios por rol
router.get('/usuarios', authMiddleware, async (req, res) => {
  try {
    const rol = req.query.rol
    const filter = rol ? { rol } : {}
    const usuarios = await Usuario.find(filter).select('-password')
    res.json(usuarios)
  } catch (err) {
    res.status(500).json({ error: 'Error al obtener usuarios' })
  }
})

module.exports = router
