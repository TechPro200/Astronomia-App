import react, { useEffect } from "react";
import { crearBase, borrarBase } from "../database/db";
import { View, TouchableOpacity, Text, Image, StyleSheet } from "react-native";
import { LinearGradient } from 'expo-linear-gradient';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import Entypo from '@expo/vector-icons/Entypo';
import Ionicons from '@expo/vector-icons/Ionicons';

export default function Landing({ navigation }) {

    useEffect(() => {
        crearBase();
    }, [])

    return (

        <LinearGradient
            colors={['#151222', '#191627', '#0f0c1a']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{
                flex: 1,
                padding: 20,
            }}
        >
            <View style={style.contenedor_principal}>

                <Image source={require('../assets/luna.png')} style={{ width: 300, height: 250, resizeMode: 'contain', marginTop: 85 }}></Image>

                <Text style={style.texto_titulo}>Astronomia-App</Text>

                <View style={{ marginBottom: '50%', marginTop: 65 }}>
                    <TouchableOpacity style={style.contenedor_boton} onPress={() => navigation.navigate("Anotaciones")}>
                        <FontAwesome name="star" size={24} color="white" />
                        <Text style={style.texto_botones}>Observaciones</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={style.contenedor_boton} onPress={() => navigation.navigate("Acerca de mi")}>
                        <Entypo name="info" size={24} color="white" />
                        <Text style={style.texto_botones}>Acerca de mi</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={style.contenedor_boton} onPress={borrarBase}>
                        <Ionicons name="trash" size={24} color="white" />
                        <Text style={style.texto_botones}>Borrar Datos</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </LinearGradient>


    )
}

const style = StyleSheet.create({
    contenedor_principal: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        margin: 0,
        padding: 0,
    },
    texto_titulo: {
        color: 'white',
        fontSize: 40,
        fontFamily: 'arial',
        fontWeight: 'bold'

    },
    contenedor_boton: {
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'center',
        justifyContent: 'center',
        backgroundColor: '#7C3AED',
        gap: 10,
        width: 250,
        height: 65,
        borderRadius: 4,
        marginBottom: 15,
        elevation: 10,
        textAlign: 'center',
    },
    texto_botones: {
        fontWeight: 'bold',
        fontSize: 20,
        color: 'white'
    },
})