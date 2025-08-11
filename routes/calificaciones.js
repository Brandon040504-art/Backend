const express = require('express');
const Calificacion = require('../models/Calificacion');
const Materia = require('../models/Materia');
const auth = require('../middleware/auth');
const router = express.Router();

// Registrar calificación (solo maestro de la materia)
router.post('/', auth, async (req, res) => {
  const { alumno, materia, nota } = req.body;
  try {
    const mat = await Materia.findById(materia);
    if (!mat) return res.status(404).json({ msg: 'Materia no encontrada' });

    if (mat.maestro.toString() !== req.user.id) {
      return res.status(403).json({ msg: 'No autorizado para esta materia' });
    }

    const calificacion = new Calificacion({ alumno, materia, nota });
    await calificacion.save();
    res.json(calificacion);
  } catch (err) {
    res.status(500).send('Error en el servidor');
  }
});

// Ver calificaciones de un alumno (alumno o admin)
router.get('/alumno/:id', auth, async (req, res) => {
  if (req.user.id !== req.params.id && req.user.rol !== 'admin') {
    return res.status(403).json({ msg: 'No autorizado' });
  }
  const calificaciones = await Calificacion.find({ alumno: req.params.id })
    .populate('materia', 'nombre')
    .populate('alumno', 'nombre email');
  res.json(calificaciones);
});

module.exports = router;
