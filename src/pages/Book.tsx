import { useState } from "react";
import { StyleSheet, Alert, SafeAreaView, Image, Text, TouchableOpacity } from "react-native";
import { RouteProp, useNavigation, useRoute } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import AsyncStorage from "@react-native-async-storage/async-storage";
import DateTimePicker from '@react-native-community/datetimepicker';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, Controller } from 'react-hook-form';

import { RootStackParamList } from "../routes";
import logo from '../assets/logo.png';
import api from '../services/api';

// Tipagem para os Hooks de Navegação
type BookRouteProp = RouteProp<RootStackParamList, 'Book'>;
type BookScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Book'>;

// 1. Schema de validação com Zod
const bookingSchema = z.object({
  date: z.date({
    required_error: 'A data da reserva é obrigatória.',
    invalid_type_error: 'Por favor, selecione uma data válida.',
  }),
});

// Inferir o tipo dos dados do formulário a partir do schema
type BookingFormData = z.infer<typeof bookingSchema>;

export function Book() {
    const navigation = useNavigation<BookScreenNavigationProp>();
    const route = useRoute<BookRouteProp>();
    const { id } = route.params; // id do spot

    const [showDatePicker, setShowDatePicker] = useState(false);

    // 2. Configuração do React Hook Form
    const { control, handleSubmit, formState: { errors } } = useForm<BookingFormData>({
      resolver: zodResolver(bookingSchema),
    });

    // 3. Função de submissão que só é chamada se a validação passar
    async function handleRequestBooking(data: BookingFormData) {
        const user_id = await AsyncStorage.getItem('user');

        try {
            // 4. CORREÇÃO IMPORTANTE NA ROTA DA API:
            // A rota correta para criar uma reserva (booking) para um spot é /spots/:spot_id/bookings
            await api.post(
                `/spots/${id}/bookings`, 
                { date: data.date }, 
                { headers: { user_id } }
            );

            Alert.alert('Sucesso!', 'Solicitação de reserva enviada.');
            navigation.navigate('List');
        } catch (error) {
            console.error("Erro ao criar reserva:", error);
            Alert.alert('Erro', 'Não foi possível realizar a reserva. Tente novamente.');
        }
    }

    function handleCancel() {
        navigation.navigate('List');
    }

    return (
        <SafeAreaView style={styles.container}>
            <Image style={styles.logo} source={logo} />
            <Text style={styles.label}>DATA DE INTERESSE *</Text>
            
            {/* 5. Substituição do TextInput por um seletor de data controlado */}
            <Controller
              control={control}
              name="date"
              render={({ field: { onChange, value } }) => (
                <>
                  <TouchableOpacity onPress={() => setShowDatePicker(true)} style={styles.input}>
                    <Text style={styles.dateText}>{value ? value.toLocaleDateString('pt-BR') : 'Selecione a data'}</Text>
                  </TouchableOpacity>

                  {showDatePicker && (
                    <DateTimePicker
                      value={value || new Date()}
                      mode="date"
                      display="default"
                      onChange={(event, selectedDate) => {
                        setShowDatePicker(false);
                        if (selectedDate) {
                          onChange(selectedDate);
                        }
                      }}
                    />
                  )}
                </>
              )}
            />
            {/* 6. Exibição da mensagem de erro do Zod */}
            {errors.date && <Text style={styles.errorMessage}>{errors.date.message}</Text>}

            {/* 7. O botão agora usa o handleSubmit do React Hook Form */}
            <TouchableOpacity onPress={handleSubmit(handleRequestBooking)} style={styles.button}>
                <Text style={styles.buttonText}>Solicitar reserva</Text>
            </TouchableOpacity>
            
            <TouchableOpacity onPress={handleCancel} style={[styles.button, styles.cancelButton]}>
                <Text style={styles.buttonText}>Cancelar</Text>
            </TouchableOpacity>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    // ...seus estilos existentes
    container:{
        marginTop: 30,
        paddingHorizontal:20,
    },
    logo:{
        height:32,
        resizeMode:'contain',
        alignSelf:'center',
        marginTop:40,
        marginBottom:40,
    },
    label:{
        fontWeight: 'bold',
        color:'#444',
        marginBottom:8,
    },
    input:{
        borderWidth:1,
        borderColor:'#ddd',
        paddingHorizontal:20,
        fontSize:16,
        color:'#444',
        height:44,
        marginBottom:5, // Diminuído para dar espaço à mensagem de erro
        borderRadius:2,
        justifyContent: 'center', // Para centralizar o texto no TouchableOpacity
    },
    dateText: {
      color: '#444',
      fontSize: 16,
    },
    button:{
        height:42, // Aumentei um pouco a altura para melhor toque
        backgroundColor:'#f05a5b',
        justifyContent: 'center',
        alignItems:'center',
        borderRadius: 2,
        marginTop: 20, // Aumentei a margem
    },
    buttonText:{
        color:'#fff',
        fontWeight:'bold',
        fontSize:15
    },
    cancelButton:{
        backgroundColor: '#ccc',
        marginTop:10,
    },
    // Estilo novo para a mensagem de erro
    errorMessage: {
      color: '#f05a5b',
      marginBottom: 10,
      fontWeight: 'bold',
      alignSelf: 'center',
    }
});