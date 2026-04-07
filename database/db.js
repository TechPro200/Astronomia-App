import * as SQLite from "expo-sqlite";

const db = SQLite.openDatabaseSync('astronomia');

export const crearBase = () => {

    try {

        db.execSync(`
                CREATE TABLE IF NOT EXISTS notas (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    titulo TEXT NOT NULL,
                    fecha_hora TEXT NOT NULL,
                    lat REAL,
                    lon REAL,
                    ubicacion TEXT,
                    duracion INTEGER,
                    tipo TEXT NOT NULL,
                    condicion_cielo TEXT NOT NULL,
                    foto TEXT,
                    nota_voz TEXT,
                    descripcion TEXT NOT NULL
                );

                CREATE TABLE IF NOT EXISTS estudiante(
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    foto TEXT,
                    nombre TEXT,
                    apellido TEXT,
                    matricula TEXT,
                    frase TEXT
                );

            `)

        console.log("Base de datos cargada correctamente")
    } catch (error) {
        console.log("ERROR: Base de datos no cargo correctamente")
    }


}

export const borrarBase = () => {

    try {

        db.execSync(`DELETE FROM notas`)

        db.execSync(`DELETE FROM estudiante`)

        console.log("La base de datos fue borrada")
    } catch (error) {
        console.log("ERROR: Base de datos no fue borrada")
    }


}

export default db

