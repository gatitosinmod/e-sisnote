# 📚 Guía: Sistema de Notas Universitarias

## Concepto

Un sistema para organizar notas de clase de forma jerárquica:

```
Facultad → Ciclo → Curso → Nota
```

## Paso 1: Modelos MongoDB

```javascript
// Facultad
const facultySchema = new mongoose.Schema({
    name: String,
    code: String
});

// Ciclo
const cycleSchema = new mongoose.Schema({
    number: Number,
    year: Number,
    semester: String,
    faculty: { type: ObjectId, ref: 'Faculty' }
});

// Curso
const courseSchema = new mongoose.Schema({
    name: String,
    code: String,
    credits: Number,
    cycle: { type: ObjectId, ref: 'Cycle' }
});

// Nota
const noteSchema = new mongoose.Schema({
    title: String,
    content: String,
    course: { type: ObjectId, ref: 'Course' },
    tags: [String]
});
```

## Paso 2: API REST

```javascript
// Obtener jerarquía completa
app.get('/api/hierarchy', async (req, res) => {
    const faculties = await Faculty.find();

    const result = await Promise.all(faculties.map(async (f) => {
        const cycles = await Cycle.find({ faculty: f._id });
        // ... nested queries
        return { ...f.toObject(), cycles };
    }));

    res.json(result);
});
```

## Paso 3: Frontend React

```jsx
function NotesBrowser() {
    const [hierarchy, setHierarchy] = useState([]);
    const [selectedCourse, setSelectedCourse] = useState(null);

    useEffect(() => {
        fetch('/api/hierarchy')
            .then(res => res.json())
            .then(setHierarchy);
    }, []);

    return (
        <div className="browser">
            <Sidebar hierarchy={hierarchy} onSelect={setSelectedCourse} />
            <NotesPanel courseId={selectedCourse} />
        </div>
    );
}
```

## Tips

1. **Índices**: Crear índices en foreign keys
2. **Populate**: Usar populate para cargar relaciones
3. **Búsqueda**: Crear índice de texto para buscar notas
4. **Lazy loading**: No cargar todas las notas de una vez
