import react, { useState, useEffect } from "react"
import * as picker from 'expo-image-picker';
import db, { crearBase } from '../database/db.js';
import { View, TextInput, TouchableOpacity, Text, Image, StyleSheet } from "react-native"
import AntDesign from '@expo/vector-icons/AntDesign';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { LinearGradient } from 'expo-linear-gradient';

export default function Acerca({ }) {
    const [nombre, setNombre] = useState("");
    const [apellido, setApellido] = useState("");
    const [matricula, setMatricula] = useState("");
    const [frase, setFrase] = useState("");
    const [foto, setFoto] = useState(null);
    const [seleccionado, setSeleccionado] = useState([]);

    const cargarDatos = () => {
        try {
            const dato = db.getAllSync("SELECT * FROM estudiante");
            console.log("Datos en DB:", dato);
            setSeleccionado(dato[0]);
        } catch (error) {
            console.log("No cargaron los datos", error);
        }
    };

    const guardarDatos = () => {
        try {

            db.execSync("DELETE FROM estudiante");
            db.runSync(
                "INSERT INTO estudiante (foto, nombre, apellido, matricula, frase) VALUES (?, ?, ?, ?, ?)",
                [foto, nombre, apellido, matricula, frase]
            );

            console.log("Datos guardado");

            setFoto(null);
            setNombre("");
            setApellido("");
            setMatricula("");
            setFrase("");

            cargarDatos();


        } catch (error) {
            console.log("Error: Los datos no se guardaron")
        }
    }

    const tomarFoto = async () => {
        const permiso = await picker.requestCameraPermissionsAsync();

        if (!permiso.granted) {
            alert("Se necesita permiso");
        }

        const resultado = await picker.launchCameraAsync({
            mediaTypes: picker.MediaTypeOptions.Images,
            quality: 1
        })

        if (!resultado.canceled) {
            setFoto(resultado.assets[0].uri);
        }
    }

    useEffect(() => {
        crearBase();
        cargarDatos();
    }, []);

    return (

        <LinearGradient
            colors={['#151222', '#191627', '#0f0c1a']} 
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{
                flex: 1,
                padding: 10,
                alignItems: 'center'
            }}
        >

            <View style={style.contenedor_general}>

                {seleccionado && (
                    <View style={{
                        backgroundColor: 'white',
                        width: 350,
                        height: 'auto',
                        alignItems: 'center',
                        borderRadius: 15,
                        borderColor: 'white',
                        borderWidth: 1,
                        marginBottom: 25,
                        backgroundColor: '#232032',
                        padding: 15,
                        elevation: 15
                    }}>

                        {seleccionado?.foto && <Image source={{ uri: seleccionado.foto }} style={{ width: '100%', height: 200, borderRadius: 15, marginBottom: 15, marginTop: 15, borderColor: 'white', borderWidth: 1 }}></Image>}

                        <View style={{
                            width: '100%',
                            marginVertical: 5,
                            gap: 10
                        }}>
                            {seleccionado?.nombre && <Text style={style.texto_presentacion}> <Text style={{ fontWeight: 'bold' }}>Nombre:</Text> {seleccionado.nombre}</Text>}
                            {seleccionado?.apellido && <Text style={style.texto_presentacion}><Text style={{ fontWeight: 'bold' }}>Apellido:</Text>  {seleccionado.apellido}</Text>}
                            {seleccionado?.matricula && <Text style={style.texto_presentacion}> <Text style={{ fontWeight: 'bold' }}>Matricula:</Text> {seleccionado.matricula}</Text>}
                            {seleccionado?.frase && <Text style={style.texto_presentacion}> <Text style={{ fontWeight: 'bold' }}>Frase:</Text> {seleccionado.frase}</Text>}
                        </View>

                    </View>
                )}

                <View style={{
                    backgroundColor: 'white',
                    marginBottom: 25,
                    width: 350,
                    height: 'auto',
                    alignItems: 'center',
                    borderRadius: 15,
                    backgroundColor: '#232032',
                    borderColor: 'white',
                    borderWidth: 1,
                    padding: 15,
                    elevation: 15
                }}>

                    <View style={{
                        flexDirection: 'row',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        width: '100%',

                    }}>
                        <TextInput style={style.input_nombre} placeholderTextColor={'white'} placeholder="Introdir Nombre" value={nombre} onChangeText={setNombre}></TextInput>
                        <TextInput style={style.input_nombre} placeholderTextColor={'white'} placeholder="Introducir Apellido" value={apellido} onChangeText={setApellido}></TextInput>
                    </View>

                    <TextInput style={style.input_normal} placeholderTextColor={'white'} placeholder="Introducir Matricula" value={matricula} onChangeText={setMatricula}></TextInput>
                    <TextInput style={style.input_normal} placeholderTextColor={'white'} placeholder="Introducir Frase" value={frase} onChangeText={setFrase}></TextInput>

                    <TouchableOpacity style={style.contenedor_boton} onPress={tomarFoto}>
                        <AntDesign name="camera" size={22} color="white" />
                        <Text style={style.texto_presentacion}>Tomar Foto</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={style.contenedor_boton} onPress={guardarDatos}>
                        <MaterialCommunityIcons name="zip-disk" size={24} color="white" />
                        <Text style={style.texto_presentacion}>Guardar Datos</Text>
                    </TouchableOpacity>
                </View>
            </View>

        </LinearGradient>

    )
}

const style = StyleSheet.create({
    contenedor_general: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        margin: 0,
        padding: 0
    },
    texto_presentacion: {
        color: "white",
        fontSize: 15
    },
    input_nombre: {
        width: 155,
        height: 45,
        borderWidth: 1,
        borderRadius: 4,
        borderColor: 'white',
        textAlign: 'center',
        justifyContent: 'space-between',
        marginBottom: 8,
        color: 'white'
    },
    input_normal: {
        width: '100%',
        marginHorizontal: 5,
        borderWidth: 1,
        borderColor: 'white',
        borderRadius: 4,
        textAlign: 'center',
        marginBottom: 8,
        height: 45,
        color: 'white'
    },
    texto_botones: {
        textAlign: 'center',
        fontWeight: 'bold',
        fontSize: 15,
        color: 'white'
    },
    contenedor_boton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
        backgroundColor: '#7C3AED',
        width: '100%',
        height: 45,
        borderRadius: 4,
        marginBottom: 8,
        elevation: 5,

    },
})

