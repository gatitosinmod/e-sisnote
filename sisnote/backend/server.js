/**
 * Sistema de Notas Universitarias - Backend
 *
 * API REST para gestionar:
 * - Facultades
 * - Ciclos
 * - Cursos
 * - Notas
 */
require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();

app.use(cors());
app.use(express.json());

// Conexión MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/sisnote')
    .then(() => console.log('✅ MongoDB conectado'))
    .catch(err => console.error('❌ Error MongoDB:', err));

// Modelos
const facultySchema = new mongoose.Schema({
    name: { type: String, required: true },
    code: { type: String, required: true, unique: true }
});

const cycleSchema = new mongoose.Schema({
    number: { type: Number, required: true },
    year: { type: Number, required: true },
    semester: { type: String, enum: ['I', 'II'], required: true },
    faculty: { type: mongoose.Schema.Types.ObjectId, ref: 'Faculty' }
});

const courseSchema = new mongoose.Schema({
    name: { type: String, required: true },
    code: { type: String, required: true },
    credits: { type: Number, default: 3 },
    cycle: { type: mongoose.Schema.Types.ObjectId, ref: 'Cycle' }
});

const noteSchema = new mongoose.Schema({
    title: { type: String, required: true },
    content: { type: String },
    course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course' },
    tags: [String],
    createdAt: { type: Date, default: Date.now }
});

const Faculty = mongoose.model('Faculty', facultySchema);
const Cycle = mongoose.model('Cycle', cycleSchema);
const Course = mongoose.model('Course', courseSchema);
const Note = mongoose.model('Note', noteSchema);

// Rutas CRUD

// Facultades
app.get('/api/faculties', async (req, res) => {
    const faculties = await Faculty.find();
    res.json(faculties);
});

app.post('/api/faculties', async (req, res) => {
    const faculty = new Faculty(req.body);
    await faculty.save();
    res.status(201).json(faculty);
});

// Ciclos
app.get('/api/cycles', async (req, res) => {
    const { faculty } = req.query;
    const filter = faculty ? { faculty } : {};
    const cycles = await Cycle.find(filter).populate('faculty');
    res.json(cycles);
});

app.post('/api/cycles', async (req, res) => {
    const cycle = new Cycle(req.body);
    await cycle.save();
    res.status(201).json(cycle);
});

// Cursos
app.get('/api/courses', async (req, res) => {
    const { cycle } = req.query;
    const filter = cycle ? { cycle } : {};
    const courses = await Course.find(filter).populate('cycle');
    res.json(courses);
});

app.post('/api/courses', async (req, res) => {
    const course = new Course(req.body);
    await course.save();
    res.status(201).json(course);
});

// Notas
app.get('/api/notes', async (req, res) => {
    const { course, search } = req.query;
    let filter = {};

    if (course) filter.course = course;
    if (search) filter.$text = { $search: search };

    const notes = await Note.find(filter)
        .populate({ path: 'course', populate: { path: 'cycle' } })
        .sort('-createdAt');
    res.json(notes);
});

app.post('/api/notes', async (req, res) => {
    const note = new Note(req.body);
    await note.save();
    res.status(201).json(note);
});

app.get('/api/notes/:id', async (req, res) => {
    const note = await Note.findById(req.params.id).populate('course');
    if (!note) return res.status(404).json({ error: 'Nota no encontrada' });
    res.json(note);
});

app.put('/api/notes/:id', async (req, res) => {
    const note = await Note.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(note);
});

app.delete('/api/notes/:id', async (req, res) => {
    await Note.findByIdAndDelete(req.params.id);
    res.json({ success: true });
});

// Jerarquía completa
app.get('/api/hierarchy', async (req, res) => {
    const faculties = await Faculty.find();

    const hierarchy = await Promise.all(faculties.map(async (faculty) => {
        const cycles = await Cycle.find({ faculty: faculty._id });

        const cyclesWithCourses = await Promise.all(cycles.map(async (cycle) => {
            const courses = await Course.find({ cycle: cycle._id });
            const coursesWithNotes = await Promise.all(courses.map(async (course) => {
                const notesCount = await Note.countDocuments({ course: course._id });
                return { ...course.toObject(), notesCount };
            }));
            return { ...cycle.toObject(), courses: coursesWithNotes };
        }));

        return { ...faculty.toObject(), cycles: cyclesWithCourses };
    }));

    res.json(hierarchy);
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
    console.log(`🚀 Servidor en http://localhost:${PORT}`);
});
