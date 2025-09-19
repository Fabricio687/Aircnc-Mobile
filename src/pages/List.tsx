import { useState, useEffect } from 'react';
import { SafeAreaView, StyleSheet, Image, ScrollView, Alert } from "react-native";
import AsyncStorage from '@react-native-async-storage/async-storage';
import socketio from 'socket.io-client';

import { SpotList } from '../components/SpotList';
import logo from '../assets/logo.png';

export function List() {
    const [techs, setTechs] = useState<string[]>([]);

    // Efeito para carregar as tecnologias salvas no dispositivo
    useEffect(() => {
        const loadTechs = async () => {
            const storagedTechs = await AsyncStorage.getItem('techs');
            
            if (storagedTechs) {
                const techsArray = storagedTechs.split(',').map((tech) => tech.trim());
                setTechs(techsArray);
            }
        };

        loadTechs();
    }, []); // Array vazio [], executa apenas uma vez quando o componente monta

    // Efeito separado para gerenciar o ciclo de vida da conexão do socket
    useEffect(() => {
        let socket; // Declara o socket aqui para ser acessível na limpeza

        const connectSocket = async () => {
            const user_id = await AsyncStorage.getItem('user');

            // Só tenta conectar se encontrar o ID do usuário
            if (user_id) {
                socket = socketio('http://10.53.52.24:3335', {
                    query: { user_id }
                });

                socket.on('booking_response', booking => {
                    Alert.alert(
                        'Atualização de Reserva',
                        `Sua reserva em ${booking.spot.company} foi ${booking.approved ? 'APROVADA' : 'REJEITADA'}`
                    );
                });
            }
        };
        
        connectSocket();

        // --- FUNÇÃO DE LIMPEZA (CLEANUP) ---
        // Esta função é executada quando o componente é "desmontado" (ex: usuário sai da tela)
        return () => {
            if (socket) {
                socket.disconnect();
            }
        };
    }, []); // Array vazio [], gerencia o ciclo de vida completo do componente

    return (
        <SafeAreaView style={styles.container}>
            <Image style={styles.logo} source={logo} />
            <ScrollView>
                {techs.map(tech => <SpotList key={tech} tech={tech} />)}
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1
    },
    logo: {
        height: 32,
        resizeMode: 'contain',
        alignSelf: 'center',
        marginTop: 40
    }
});