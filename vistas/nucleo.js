import react, { useState, useEffect } from "react"
import { View, TextInput, TouchableOpacity, Text, Image, FlatList, StyleSheet, Modal, } from "react-native";
import * as local from 'expo-location';
import * as picker from 'expo-image-picker';
import { Audio } from "expo-av";
import db, { crearBase } from '../database/db.js';
import { WebView } from 'react-native-webview';
import AntDesign from '@expo/vector-icons/AntDesign';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { LinearGradient } from 'expo-linear-gradient';


export default function Menu() {
    const [titulo, setTitulo] = useState("");
    const [fecha, setFecha] = useState("");
    const [ubicacion, setUbicacion] = useState(null);
    const [lat, setLat] = useState(null);
    const [lon, setLon] = useState(null);
    const [duraccion, setDuraccion] = useState(null);
    const [tipo, setTipo] = useState("");
    const [condiccion, setCondiccion] = useState("");
    const [descripcion, setDescripcion] = useState("");
    const [foto, setFoto] = useState(null);
    const [voz, setVoz] = useState(null);
    const [lista, setLista] = useState([]);
    const [seleccionado, setSeleccionado] = useState(null)
    const [visible, setVisible] = useState(false);
    const [filtroLugar, setFiltroLugar] = useState("");
    const [filtroFecha, setFiltroFecha] = useState("");
    const [filtroCategoria, setFiltroCategoria] = useState("");
    const [grabacion, setGrabacion] = useState(null);
    const [mapa, setMapa] = useState("")

    const filtroLista = lista.filter(item => {

        return (
            (filtroLugar === "" || item.ubicacion?.toLowerCase().includes(filtroLugar.toLowerCase())) &&
            (filtroFecha === "" || item.fecha_hora?.includes(filtroFecha)) &&
            (filtroCategoria === "" || item.tipo?.toLowerCase().includes(filtroCategoria.toLowerCase()))
        );
    });

    const cargarDatos = () => {
        try {
            const dato = db.getAllSync("SELECT * FROM notas");
            console.log("Datos en DB:", dato);
            setLista(dato);
        } catch (error) {
            console.log("No cargaron los datos", error);
        }
    };

    const guardarDatos = () => {
        try {
            db.runSync(
                "INSERT INTO notas (titulo, fecha_hora, lat, lon, ubicacion, duracion, tipo, condicion_cielo, foto, nota_voz, descripcion) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
                [titulo, fecha, lat, lon, ubicacion, duraccion, tipo, condiccion, foto, voz, descripcion]
            );

            console.log("Datos guardado");

            setTitulo("");
            setFecha("");
            setUbicacion(null);
            setLat(null);
            setLon(null);
            setDuraccion(null);
            setTipo("");
            setCondiccion("");
            setDescripcion("");
            setFoto(null);
            setVoz(null);

            cargarDatos();


        } catch (error) {
            console.log("Error: Los datos no cargaron")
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

    const buscarUbicacion = async () => {

        const { status } = await local.requestForegroundPermissionsAsync();
        if (status !== 'granted') return;

        const location = await local.getCurrentPositionAsync({});
        const latitud = location.coords.latitude;
        const longitud = location.coords.longitude;

        setLat(latitud.toString());
        setLon(longitud.toString());

        const [dir] = await local.reverseGeocodeAsync({
            latitude: latitud,
            longitude: longitud
        });

        setUbicacion(`${dir?.city || ''}, ${dir?.country || ''}`);


    }

    const grabarNota = async () => {
        await Audio.requestPermissionsAsync();
        const { recording } = await Audio.Recording.createAsync(
            Audio.RecordingOptionsPresets.HIGH_QUALITY
        );
        setGrabacion(recording);

    }

    const detenerNota = async () => {
        await grabacion.stopAndUnloadAsync();
        const uri = grabacion.getURI();
        setVoz(uri);
    };

    const reproducirnota = async (uri) => {
        const { sound } = await Audio.Sound.createAsync({ uri });
        await sound.playAsync();
    };

    useEffect(() => {
        crearBase();
        cargarDatos();
    }, []);

    const latit = parseFloat(seleccionado?.lat);
    const longi = parseFloat(seleccionado?.lon);

    const cordenadas = !isNaN(latit) && !isNaN(longi);

    useEffect(() => {
        if (!cordenadas) return;

        setMapa(`
         <html>
      <head>
       <meta name="viewport" content="width=device-width, initial-scale=1 .0"></meta>
       <link rel="stylesheet" href="https://unpkg.com/leaflet/dist/leaflet.css"></link>
       <style>
        html, body {
        margin: 0;
        padding: 0;
        height: 100%;
      }
       #map {height: 100vh; margin: 0;}
       </style>
      </head>
      <body>
        <div id='map'></div>
        <script src="https://unpkg.com/leaflet/dist/leaflet.js"></script>
        <script>
          var map = L.map('map').setView([${latit}, ${longi}], 13);

          L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{
            maxZoom: 30
          }).addTo(map);

          L.marker([${latit}, ${longi}]).addTo(map).bindPopup("<b>${seleccionado?.ubicacion || ''}</b>").openPopup();
        </script>
      </body>
    </html>`)
    }, [seleccionado])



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
            <View style={{
                margin: 0,
                padding: 10,
                flex: 1,
                alignItems: 'center',
            }}
            >

                {seleccionado && (

                    <Modal visible={visible} animationType="fade" transparent={true}>

                        <View style={{
                            flex: 1,
                            backgroundColor: 'rgba(0,0,0,0.6)',
                            justifyContent: 'center',
                            alignItems: 'center'
                        }}>

                            <View style={{
                                padding: 15,
                                width: 350,
                                height: "auto",
                                elevation: 10,
                                borderRadius: 15,
                                borderWidth: 1,
                                borderColor: 'white',
                                backgroundColor: '#232032',
                                alignItems: 'center',
                            }}>

                                <TouchableOpacity style={{ width: '10%', height: 45, borderRadius: 3, alignSelf: 'flex-end' }} onPress={() => setVisible(false)}>
                                    <AntDesign name="close" size={24} color="white" />
                                </TouchableOpacity>

                                {seleccionado?.foto && (
                                    <Image source={{ uri: seleccionado.foto }} style={{ width: '100%', height: 200, alignSelf: "center", marginBottom: 20, borderRadius: 15, borderColor: 'white', borderWidth: 1 }}>
                                    </Image>)}

                                {seleccionado?.nota_voz && (
                                    <TouchableOpacity style={{ flexDirection: "row", gap: 7 }} onPress={() => reproducirnota(seleccionado.nota_voz)}>
                                        <AntDesign name="play-circle" size={20} color="white" />
                                        <Text style={{ color: 'white' }} >Reproducir Nota</Text>
                                    </TouchableOpacity>
                                )}

                                <View style={{ width: '100%', marginVertical: 15, gap: 3 }}>
                                    {seleccionado?.titulo && <Text style={{ color: 'white' }}><Text style={{ fontWeight: 'bold' }}>Titulo:</Text> {seleccionado.titulo}</Text>}
                                    {seleccionado?.descripcion && <Text style={{ color: 'white' }} ><Text style={{ fontWeight: 'bold' }}>Descripcion:</Text> {seleccionado.descripcion}</Text>}
                                    {seleccionado?.tipo && <Text style={{ color: 'white' }} ><Text style={{ fontWeight: 'bold' }}>Tipo:</Text> {seleccionado.tipo}</Text>}
                                    {seleccionado?.condicion_cielo && <Text style={{ color: 'white' }} ><Text style={{ fontWeight: 'bold' }}>Condiccion:</Text> {seleccionado.condicion_cielo}</Text>}
                                    {seleccionado?.fecha_hora && <Text style={{ color: 'white' }} ><Text style={{ fontWeight: 'bold' }}>Fecha: </Text> {seleccionado.fecha_hora}</Text>}
                                    {seleccionado?.duracion && <Text style={{ color: 'white' }} ><Text style={{ fontWeight: 'bold' }}>Duracion:</Text> {seleccionado.duracion}</Text>}
                                    {seleccionado?.ubicacion && <Text style={{ color: 'white' }} ><Text style={{ fontWeight: 'bold' }}>Ubicacion:</Text> {seleccionado.ubicacion}</Text>}
                                    {seleccionado?.lat && <Text style={{ color: 'white' }}> <Text style={{ fontWeight: 'bold' }}>Latitud:</Text> {seleccionado.lat}</Text>}
                                    {seleccionado?.lon && <Text style={{ color: 'white' }}> <Text style={{ fontWeight: 'bold' }}>Longitud:</Text> {seleccionado.lon}</Text>}
                                </View>

                                {cordenadas && (

                                    <View style={{ width: '100%', height: 150, marginBottom: 5 }}>
                                        <WebView originWhitelist={['*']} source={{ html: mapa }} style={{ flex: 1 }}></WebView>
                                    </View>
                                )}



                            </View>

                        </View>


                    </Modal>

                )}


                <View style={style.contenedor_input} >


                    {foto && <Image source={{ uri: foto }} style={{ width: '100%', height: 200, alignSelf: "center", marginBottom: 20, borderColor: 'white', borderWidth: 2 }}></Image>}

                    <View style={{
                        flexDirection: 'row',
                        justifyContent: 'space-between',
                    }}>
                        <TextInput style={style.input} placeholderTextColor={"white"} placeholder="Ingresar Titulo" value={titulo} onChangeText={setTitulo}></TextInput>
                        <TextInput style={style.input} placeholderTextColor={"white"} placeholder="Ingresar Descripcion" value={descripcion} onChangeText={setDescripcion}></TextInput>
                    </View>


                    <View style={{
                        flexDirection: 'row',
                        justifyContent: 'space-between'
                    }}>
                        <TextInput style={style.input} placeholderTextColor={"white"} placeholder="Ingresar Tipo" value={tipo} onChangeText={setTipo}></TextInput>
                        <TextInput style={style.input} placeholderTextColor={"white"} placeholder="Ingresar Fenomeno" value={condiccion} onChangeText={setCondiccion}></TextInput>
                    </View>

                    <View style={{
                        flexDirection: 'row',
                        justifyContent: 'space-between'
                    }}>
                        <TextInput style={style.input} placeholderTextColor={"white"} placeholder="Ingresar Duracion" value={duraccion} onChangeText={setDuraccion}></TextInput>
                        <TextInput style={style.input} placeholderTextColor={"white"} placeholder="Ingresar Fecha" value={fecha} onChangeText={setFecha}></TextInput>
                    </View>

                    <View style={style.contenedor_ubicacion}>
                        <TextInput style={style.input} placeholderTextColor={"white"} placeholder="Ingresar Latitud" value={lat} onChangeText={setLat}></TextInput>
                        <TextInput style={style.input} placeholderTextColor={"white"} placeholder="Ingresar Longitud" value={lon} onChangeText={setLon}></TextInput>
                    </View>

                    <TextInput style={style.input_ubicacion} placeholderTextColor={"white"} placeholder="Ingresar Ubicacion" value={ubicacion} onChangeText={setUbicacion}></TextInput>

                    <TouchableOpacity onPress={buscarUbicacion} style={style.contenedor_boton}>
                        <MaterialCommunityIcons name="google-maps" size={24} color="white" />
                        <Text style={style.texto_botones}>Insertar Ubicacion GPS</Text>
                    </TouchableOpacity>

                    <TouchableOpacity onPress={tomarFoto} style={style.contenedor_boton}>
                        <AntDesign name="camera" size={22} color="white" />
                        <Text style={style.texto_botones}>Insertar Foto</Text>
                    </TouchableOpacity>

                    <View style={{
                        flexDirection: 'row',
                        justifyContent: 'space-between'
                    }}>

                        <TouchableOpacity onPress={grabarNota} style={style.contenedor_boton_voz}>
                            <MaterialCommunityIcons name="record-rec" size={30} color="white" />
                            <Text style={style.texto_botones}>Grabar</Text>
                        </TouchableOpacity>

                        <TouchableOpacity onPress={detenerNota} style={style.contenedor_boton_voz}>
                            <MaterialCommunityIcons name="stop-circle-outline" size={24} color="white" />
                            <Text style={style.texto_botones}>Detener</Text>
                        </TouchableOpacity>

                    </View>

                    <TouchableOpacity onPress={guardarDatos} style={style.contenedor_boton}>
                        <MaterialCommunityIcons name="zip-disk" size={24} color="white" />
                        <Text style={style.texto_botones}>Guardar Evento</Text>
                    </TouchableOpacity>


                </View>

                <View style={{
                    marginTop: 15,
                    flexDirection: 'column',
                    justifyContent: 'flex-start',
                    backgroundColor: '#232032',
                    borderWidth: 1,
                    borderColor: 'white',
                    width: 350,
                    borderRadius: 15,
                    elevation: 10,
                    padding: 10,
                }}>

                    <View style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'center'
                    }}>
                        <TextInput style={style.input_buscador} placeholderTextColor={'white'} placeholder="Fecha" value={filtroFecha} onChangeText={setFiltroFecha}></TextInput>
                        <TextInput style={style.input_buscador} placeholderTextColor={'white'} placeholder="Tipo" value={filtroCategoria} onChangeText={setFiltroCategoria}></TextInput>
                        <TextInput style={style.input_buscador} placeholderTextColor={'white'} placeholder="Lugar" value={filtroLugar} onChangeText={setFiltroLugar}></TextInput>
                    </View>


                    <FlatList style={{ maxHeight: 100 }} data={filtroLista}
                        keyExtractor={(item) => item.id.toString()}
                        renderItem={({ item }) => (
                            <TouchableOpacity style={style.listas} onPress={() => { setSeleccionado(item); setVisible(true) }}>

                                {item?.titulo && (
                                    <Text style={{ textAlign: 'center', color: 'white' }}>Titulo: {item.titulo}</Text>
                                )}
                                {item?.fecha_hora && (
                                    <Text style={{ textAlign: 'center', color: 'white' }}>Fecha: {item.fecha_hora}</Text>
                                )}
                                {item?.condicion_cielo && (
                                    <Text style={{ textAlign: 'center', color: 'white' }}>Tipo: {item.tipo}</Text>
                                )}
                                {item?.ubicacion && (
                                    <Text style={{ textAlign: 'center', color: 'white' }}>Ubicacion: {item.ubicacion}</Text>
                                )}





                            </TouchableOpacity>
                        )} />
                </View>

            </View>

        </LinearGradient>

    )

}

const style = StyleSheet.create({
    contenedor_input: {
        flexDirection: 'column',
        justifyContent: 'flex-start',
        backgroundColor: "#232032",
        borderColor: 'white',
        borderWidth: 1,
        width: 350,
        borderRadius: 15,
        elevation: 10,
        padding: 15
    },
    input: {
        width: 155,
        borderWidth: 1,
        borderColor: 'white',
        borderRadius: 4,
        textAlign: 'center',
        marginBottom: 8,
        color: 'white',
        height: 45
    },
    input_buscador: {
        width: 100,
        height: 45,
        marginHorizontal: 'auto',
        borderWidth: 1,
        borderColor: 'white',
        borderRadius: 4,
        textAlign: 'center',
        marginBottom: 8,
        color: 'white',
    },
    contenedor_ubicacion: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        backgroundColor: "#232032",
        width: "auto",
        borderRadius: 15,
    },
    input_ubicacion: {
        width: 'auto',
        borderWidth: 1,
        borderRadius: 8,
        textAlign: 'center',
        borderColor: 'white',
        color: 'white',
        marginBottom: 8,
        height: 45
    },
    contenedor_boton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
        backgroundColor: '#7C3AED',
        height: 45,
        borderRadius: 10,
        marginBottom: 8,
        elevation: 5,

    },
    contenedor_boton_voz: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
        margin: 'auto',
        backgroundColor: '#7C3AED',
        height: 45,
        width: '49%',
        borderRadius: 10,
        marginBottom: 8,
        elevation: 5,

    },
    texto_botones: {
        textAlign: 'center',
        fontWeight: 'bold',
        fontSize: 15,
        color: 'white'
    },
    listas: {
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
        width: 'auto',
        borderColor: 'white',
        borderWidth: 1,
        borderRadius: 8,
        marginBottom: 5
    }
})