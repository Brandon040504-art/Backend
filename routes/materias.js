const express = require('express');
const Materia = require('../models/Materia');
const auth = require('../middleware/auth');
const router = express.Router();

// Crear materia (solo admin o maestro)
router.post('/', auth, async (req, res) => {
  try {
    if (!['admin', 'maestro'].includes(req.user.rol)) {
      return res.status(403).json({ msg: 'No autorizado' });
    }
    const { nombre } = req.body;
    const materia = new Materia({ nombre, maestro: req.user.id });
    await materia.save();
    res.json(materia);
  } catch (err) {
    res.status(500).send('Error en el servidor');
  }
});

// Listar materias
router.get('/', auth, async (req, res) => {
  const materias = await Materia.find().populate('maestro', 'nombre email');
  res.json(materias);
});

module.exports = router;
