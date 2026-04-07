import react from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

const Stack = createNativeStackNavigator();

import Nucleo from "./vistas/nucleo";
import Acerca from "./vistas/acerca";
import Landing from "./vistas/landing";

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{
        headerStyle: {
          
          backgroundColor: "#211f29",
        },
        headerTintColor: "#fff",
        headerTitleStyle: {
          fontWeight: "bold",
        },
      }}>
        <Stack.Screen name="Menu" component={Landing}></Stack.Screen>
        <Stack.Screen name="Anotaciones" component={Nucleo}></Stack.Screen>
        <Stack.Screen name="Acerca de mi" component={Acerca}></Stack.Screen>
      </Stack.Navigator>
    </NavigationContainer>
  );
}


