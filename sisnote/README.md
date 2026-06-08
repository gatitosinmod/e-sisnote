# 📚 Sistema de Notas Universitarias

Sistema para organizar notas de clase con jerarquía: Facultad → Ciclo → Curso → Nota.

## Características

- ✅ Organización jerárquica
- ✅ Búsqueda por texto
- ✅ Filtros por ciclo/curso
- ✅ Tags para categorizar
- ✅ MERN Stack (MongoDB, Express, React, Node.js)

## Instalación

```bash
# Backend
cd backend
npm install
npm run dev

# Frontend
cd frontend
npm install
npm run dev
```

## Estructura de Datos

```
Facultad (Ingeniería)
├── Ciclo 1 (2024-I)
│   ├── Curso (Cálculo I)
│   │   ├── Nota 1
│   │   └── Nota 2
│   └── Curso (Física I)
└── Ciclo 2 (2024-II)
    └── ...
```

## API Endpoints

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | /api/faculties | Listar facultades |
| GET | /api/cycles | Listar ciclos |
| GET | /api/courses | Listar cursos |
| GET | /api/notes | Listar notas |
| POST | /api/notes | Crear nota |
| GET | /api/hierarchy | Árbol completo |
