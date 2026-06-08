/**
 * Modelos PostgreSQL - Sistema de Notas Universitarias
 *
 * Jerarquía: Facultad → Ciclo → Curso → Nota
 */
const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../config/database');

// ============================================
// MODELO: FACULTAD
// ============================================

class Faculty extends Model {}

Faculty.init({
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    name: {
        type: DataTypes.STRING(100),
        allowNull: false
    },
    code: {
        type: DataTypes.STRING(20),
        allowNull: false,
        unique: true
    }
}, {
    sequelize,
    modelName: 'Faculty',
    tableName: 'faculties',
    timestamps: true,
    underscored: true
});

// ============================================
// MODELO: CICLO
// ============================================

class Cycle extends Model {}

Cycle.init({
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    number: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    year: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    semester: {
        type: DataTypes.ENUM('I', 'II'),
        allowNull: false
    },
    faculty_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: Faculty,
            key: 'id'
        }
    }
}, {
    sequelize,
    modelName: 'Cycle',
    tableName: 'cycles',
    timestamps: true,
    underscored: true
});

// ============================================
// MODELO: CURSO
// ============================================

class Course extends Model {}

Course.init({
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    name: {
        type: DataTypes.STRING(100),
        allowNull: false
    },
    code: {
        type: DataTypes.STRING(20),
        allowNull: false
    },
    credits: {
        type: DataTypes.INTEGER,
        defaultValue: 3
    },
    cycle_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: Cycle,
            key: 'id'
        }
    }
}, {
    sequelize,
    modelName: 'Course',
    tableName: 'courses',
    timestamps: true,
    underscored: true
});

// ============================================
// MODELO: NOTA
// ============================================

class Note extends Model {}

Note.init({
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    title: {
        type: DataTypes.STRING(200),
        allowNull: false
    },
    content: {
        type: DataTypes.TEXT
    },
    course_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: Course,
            key: 'id'
        }
    },
    // Tags como array de PostgreSQL
    tags: {
        type: DataTypes.ARRAY(DataTypes.STRING),
        defaultValue: []
    }
}, {
    sequelize,
    modelName: 'Note',
    tableName: 'notes',
    timestamps: true,
    underscored: true,
    indexes: [
        // Índice de texto completo para búsqueda
        {
            type: 'FULLTEXT',
            fields: ['title', 'content']
        }
    ]
});

// ============================================
// RELACIONES
// ============================================

// Faculty -> Cycles (1:N)
Faculty.hasMany(Cycle, { foreignKey: 'faculty_id', as: 'cycles' });
Cycle.belongsTo(Faculty, { foreignKey: 'faculty_id', as: 'faculty' });

// Cycle -> Courses (1:N)
Cycle.hasMany(Course, { foreignKey: 'cycle_id', as: 'courses' });
Course.belongsTo(Cycle, { foreignKey: 'cycle_id', as: 'cycle' });

// Course -> Notes (1:N)
Course.hasMany(Note, { foreignKey: 'course_id', as: 'notes' });
Note.belongsTo(Course, { foreignKey: 'course_id', as: 'course' });

module.exports = { Faculty, Cycle, Course, Note };
