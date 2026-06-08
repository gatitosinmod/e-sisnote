/**
 * Sistema de Notas Universitarias - Backend
 * VERSIÓN POSTGRESQL
 *
 * API REST para gestionar:
 * - Facultades
 * - Ciclos
 * - Cursos
 * - Notas
 */
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { Op } = require('sequelize');

// Configuración de base de datos
const { testConnection, syncDatabase, sequelize } = require('./config/database');
const { Faculty, Cycle, Course, Note } = require('./models/index.postgres');

const app = express();

app.use(cors());
app.use(express.json());

// ========================================
// RUTAS CRUD
// ========================================

// --- FACULTADES ---
app.get('/api/faculties', async (req, res) => {
    try {
        const faculties = await Faculty.findAll({
            order: [['name', 'ASC']]
        });
        res.json(faculties);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/faculties', async (req, res) => {
    try {
        const faculty = await Faculty.create(req.body);
        res.status(201).json(faculty);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

app.put('/api/faculties/:id', async (req, res) => {
    try {
        const faculty = await Faculty.findByPk(req.params.id);
        if (!faculty) return res.status(404).json({ error: 'Facultad no encontrada' });

        await faculty.update(req.body);
        res.json(faculty);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

app.delete('/api/faculties/:id', async (req, res) => {
    try {
        const faculty = await Faculty.findByPk(req.params.id);
        if (!faculty) return res.status(404).json({ error: 'Facultad no encontrada' });

        await faculty.destroy();
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// --- CICLOS ---
app.get('/api/cycles', async (req, res) => {
    try {
        const { faculty } = req.query;
        const where = faculty ? { faculty_id: faculty } : {};

        const cycles = await Cycle.findAll({
            where,
            include: [{ model: Faculty, as: 'faculty' }],
            order: [['year', 'DESC'], ['semester', 'DESC'], ['number', 'ASC']]
        });
        res.json(cycles);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/cycles', async (req, res) => {
    try {
        const cycle = await Cycle.create({
            ...req.body,
            faculty_id: req.body.faculty // Mapear para compatibilidad
        });
        res.status(201).json(cycle);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

app.put('/api/cycles/:id', async (req, res) => {
    try {
        const cycle = await Cycle.findByPk(req.params.id);
        if (!cycle) return res.status(404).json({ error: 'Ciclo no encontrado' });

        await cycle.update(req.body);
        res.json(cycle);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

app.delete('/api/cycles/:id', async (req, res) => {
    try {
        const cycle = await Cycle.findByPk(req.params.id);
        if (!cycle) return res.status(404).json({ error: 'Ciclo no encontrado' });

        await cycle.destroy();
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// --- CURSOS ---
app.get('/api/courses', async (req, res) => {
    try {
        const { cycle } = req.query;
        const where = cycle ? { cycle_id: cycle } : {};

        const courses = await Course.findAll({
            where,
            include: [{
                model: Cycle,
                as: 'cycle',
                include: [{ model: Faculty, as: 'faculty' }]
            }],
            order: [['name', 'ASC']]
        });
        res.json(courses);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/courses', async (req, res) => {
    try {
        const course = await Course.create({
            ...req.body,
            cycle_id: req.body.cycle // Mapear para compatibilidad
        });
        res.status(201).json(course);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

app.put('/api/courses/:id', async (req, res) => {
    try {
        const course = await Course.findByPk(req.params.id);
        if (!course) return res.status(404).json({ error: 'Curso no encontrado' });

        await course.update(req.body);
        res.json(course);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

app.delete('/api/courses/:id', async (req, res) => {
    try {
        const course = await Course.findByPk(req.params.id);
        if (!course) return res.status(404).json({ error: 'Curso no encontrado' });

        await course.destroy();
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// --- NOTAS ---
app.get('/api/notes', async (req, res) => {
    try {
        const { course, search, tag } = req.query;
        const where = {};

        if (course) where.course_id = course;

        // Búsqueda de texto en PostgreSQL
        if (search) {
            where[Op.or] = [
                { title: { [Op.iLike]: `%${search}%` } },
                { content: { [Op.iLike]: `%${search}%` } }
            ];
        }

        // Filtrar por tag
        if (tag) {
            where.tags = { [Op.contains]: [tag] };
        }

        const notes = await Note.findAll({
            where,
            include: [{
                model: Course,
                as: 'course',
                include: [{
                    model: Cycle,
                    as: 'cycle',
                    include: [{ model: Faculty, as: 'faculty' }]
                }]
            }],
            order: [['created_at', 'DESC']]
        });
        res.json(notes);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/notes', async (req, res) => {
    try {
        const note = await Note.create({
            ...req.body,
            course_id: req.body.course // Mapear para compatibilidad
        });
        res.status(201).json(note);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

app.get('/api/notes/:id', async (req, res) => {
    try {
        const note = await Note.findByPk(req.params.id, {
            include: [{
                model: Course,
                as: 'course',
                include: [{
                    model: Cycle,
                    as: 'cycle',
                    include: [{ model: Faculty, as: 'faculty' }]
                }]
            }]
        });
        if (!note) return res.status(404).json({ error: 'Nota no encontrada' });
        res.json(note);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.put('/api/notes/:id', async (req, res) => {
    try {
        const note = await Note.findByPk(req.params.id);
        if (!note) return res.status(404).json({ error: 'Nota no encontrada' });

        await note.update(req.body);
        res.json(note);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

app.delete('/api/notes/:id', async (req, res) => {
    try {
        const note = await Note.findByPk(req.params.id);
        if (!note) return res.status(404).json({ error: 'Nota no encontrada' });

        await note.destroy();
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Obtener todos los tags únicos
app.get('/api/tags', async (req, res) => {
    try {
        const notes = await Note.findAll({
            attributes: ['tags'],
            where: {
                tags: { [Op.ne]: null }
            }
        });

        // Extraer tags únicos
        const allTags = new Set();
        notes.forEach(note => {
            if (note.tags) {
                note.tags.forEach(tag => allTags.add(tag));
            }
        });

        res.json(Array.from(allTags).sort());
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// --- JERARQUÍA COMPLETA ---
app.get('/api/hierarchy', async (req, res) => {
    try {
        const faculties = await Faculty.findAll({
            include: [{
                model: Cycle,
                as: 'cycles',
                include: [{
                    model: Course,
                    as: 'courses'
                }]
            }],
            order: [
                ['name', 'ASC'],
                [{ model: Cycle, as: 'cycles' }, 'year', 'DESC'],
                [{ model: Cycle, as: 'cycles' }, 'number', 'ASC'],
                [{ model: Cycle, as: 'cycles' }, { model: Course, as: 'courses' }, 'name', 'ASC']
            ]
        });

        // Agregar conteo de notas para cada curso
        const hierarchy = await Promise.all(faculties.map(async (faculty) => {
            const facultyData = faculty.toJSON();

            facultyData.cycles = await Promise.all(facultyData.cycles.map(async (cycle) => {
                cycle.courses = await Promise.all(cycle.courses.map(async (course) => {
                    const notesCount = await Note.count({ where: { course_id: course.id } });
                    return { ...course, notesCount };
                }));
                return cycle;
            }));

            return facultyData;
        }));

        res.json(hierarchy);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Health check
app.get('/api/health', (req, res) => {
    res.json({
        status: 'ok',
        database: 'PostgreSQL',
        timestamp: new Date().toISOString()
    });
});

// ========================================
// INICIAR SERVIDOR
// ========================================

const startServer = async () => {
    const connected = await testConnection();
    if (!connected) process.exit(1);

    if (process.env.NODE_ENV === 'development') {
        await syncDatabase(false);
    }

    const PORT = process.env.PORT || 3001;
    app.listen(PORT, () => {
        console.log(`
    ================================================
    📚 Sistema de Notas Universitarias (PostgreSQL)
    ================================================
    🚀 Servidor en http://localhost:${PORT}
    📊 API: http://localhost:${PORT}/api
    🐘 DB: PostgreSQL
    ================================================
        `);
    });
};

startServer();
